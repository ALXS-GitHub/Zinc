#!/usr/bin/env python3
"""Finalise et vérifie un schéma : ressources embarquées, contrôle automatique, capture PNG.

    python render.py schema.html                  # embarque police/icônes/logos, contrôle, → schema.png (×2)
    python render.py schema.html --figure         # PNG du schéma seul (sans titre ni marge) pour un livrable
    python render.py schema.html --grid           # PNG avec quadrillage de coordonnées (placement libre)
    python render.py schema.html --scale 3 -o fig.png
    python render.py schema.html --dark           # capture en mode sombre (schema-dark.png)
    python render.py schema.html --style trame    # le rend dans un style de Zinc (panneau pour revenir au défaut)
    python render.py schema.html --pour doc.html  # figure pour un livrable : prend son style, son accent et son neutre,
                                                  # et sort la paire claire et sombre (schema-figure.png, schema-figure-dark.png)
    python render.py schema.html --no-png         # seulement embarquer + contrôler

Le fichier HTML est mis à jour sur place : thème, composants, moteur et feuille du style courants, puis un bloc <script id="diagram-assets"> y embarque la police,
les icônes Lucide et les logos utilisés. Il devient autonome (aucune requête réseau), donc utilisable
hors ligne, en artifact claude.ai et dans un Word. Relancer la commande après chaque modification.
La taille de la capture est calculée d'après le schéma : rien à régler, rien n'est coupé.
Code de sortie : 0 = contrôle OK, 2 = problèmes listés (à corriger puis relancer).
"""
import argparse
import base64
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unicodedata
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dstools  # noqa: E402  (copie générée par bun run plugin, dépôt Zinc)
import sync  # noqa: E402

SKILL = Path(__file__).resolve().parent.parent
CACHE = Path(os.environ.get("DIAGRAMS_CACHE", Path.home() / ".cache" / "claude-diagrams"))
LUCIDE, SIMPLE, DEVICON = "0.460.0", "13.21.0", "2.17.0"
MIRRORS = {  # essayés dans l'ordre ; le premier qui répond gagne
    "lucide": ["https://cdn.jsdelivr.net/npm/lucide-static@" + LUCIDE + "/icons/{p}",
               "https://raw.githubusercontent.com/lucide-icons/lucide/" + LUCIDE + "/icons/{p}"],
    "si": ["https://cdn.jsdelivr.net/npm/simple-icons@" + SIMPLE + "/{p}",
           "https://raw.githubusercontent.com/simple-icons/simple-icons/" + SIMPLE + "/{p}"],
    "devicon": ["https://cdn.jsdelivr.net/npm/devicon@" + DEVICON + "/icons/{p}",
                "https://raw.githubusercontent.com/devicons/devicon/v" + DEVICON + "/icons/{p}"],
}
NPM = {"lucide": ("lucide-static@" + LUCIDE, "package/icons/{p}"), "si": ("simple-icons@" + SIMPLE, "package/{p}")}
SI_REPLACE = {"+": "plus", ".": "dot", "&": "and", "đ": "d", "ħ": "h", "ı": "i", "ĸ": "k", "ŀ": "l", "ł": "l", "ß": "ss", "ŧ": "t"}


def fetch(kind: str, path: str):
    """Octets d'une ressource (cache disque → miroirs HTTP → npm pack), ou None."""
    cached = CACHE / kind / path
    if cached.exists():
        return cached.read_bytes()
    data = None
    for tpl in MIRRORS[kind]:
        try:
            req = urllib.request.Request(tpl.format(p=path), headers={"User-Agent": "diagrams-skill"})
            with urllib.request.urlopen(req, timeout=8) as r:
                if r.status == 200:
                    data = r.read()
                    break
        except Exception:
            continue
    if data is None and kind in NPM and shutil.which("npm"):
        pkg, member = NPM[kind]
        tgz_dir = CACHE / "_npm"
        tgz_dir.mkdir(parents=True, exist_ok=True)
        pattern = pkg.split("@")[0] + "-*.tgz"
        tgz = next(tgz_dir.glob(pattern), None)
        if tgz is None:
            subprocess.run(["npm", "pack", pkg, "--silent", "--pack-destination", str(tgz_dir)],
                           capture_output=True, timeout=180, shell=platform.system() == "Windows")
            tgz = next(tgz_dir.glob(pattern), None)
        if tgz:
            try:
                with tarfile.open(tgz) as tf:
                    data = tf.extractfile(member.format(p=path)).read()
            except Exception:
                data = None
    if data is not None:
        cached.parent.mkdir(parents=True, exist_ok=True)
        cached.write_bytes(data)
    return data


def si_slug(title: str) -> str:
    title = title.lower()
    for a, b in SI_REPLACE.items():
        title = title.replace(a, b)
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", title))


_si_hex = None


def si_color(slug: str):
    global _si_hex
    if _si_hex is None:
        _si_hex = {}
        raw = fetch("si", "_data/simple-icons.json")
        if raw:
            for ic in json.loads(raw)["icons"]:
                _si_hex[ic.get("slug") or si_slug(ic["title"])] = ic["hex"]
    return _si_hex.get(slug)


def data_uri(svg: bytes) -> str:
    return "data:image/svg+xml;base64," + base64.b64encode(svg).decode()


def logo(key: str):
    src, _, rest = key.partition(":")
    name, _, variant = rest.partition(":")
    if src == "si":
        svg = fetch("si", f"icons/{name}.svg")
        if svg is None:
            return None
        color = variant or si_color(name) or "111827"
        fill = color if color.isalpha() else "#" + color
        return data_uri(svg.replace(b"<svg ", f'<svg fill="{fill}" '.encode(), 1))
    if src == "devicon":
        svg = fetch("devicon", f"{name}/{name}-{variant or 'original'}.svg")
        return data_uri(svg) if svg else None
    return None


def dark_logo(key: str) -> bool:
    """Logo presque noir (GitHub, Vercel…) : à inverser en mode sombre (classe logo-dark)."""
    src, _, rest = key.partition(":")
    name, _, variant = rest.partition(":")
    if src == "devicon":   # noir si aucune couleur claire n'y est écrite (Rust, GitHub…)
        svg = (fetch("devicon", f"{name}/{name}-{variant or 'original'}.svg") or b"").decode("utf-8", "replace")
        shades = re.findall(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", svg)
        rgb = [[int(c * 2 if len(h) == 3 else c, 16) for c in re.findall("." * (len(h) // 3), h)] for h in shades]
        return bool(svg) and "Gradient" not in svg and all(.2126 * r + .7152 * g + .0722 * b < 60 for r, g, b in rgb)
    color = variant or (si_color(name) if src == "si" else None) or ""
    m = re.fullmatch(r"#?([0-9a-fA-F]{6})", color)
    if not m:
        return False
    r, g, b = (int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4))
    return .2126 * r + .7152 * g + .0722 * b < 60


def bundle(html: str):
    """Renvoie (html avec bloc d'assets, avertissements)."""
    if '<script id="diagram-engine">' not in html:
        sys.exit('render.py : ce fichier n\'est pas un schéma v2 (pas de <script id="diagram-engine">). '
                 "Partir de templates/schema.html.")
    warn, icons, logos = [], {}, {}
    for name in sorted(set(re.findall(r'data-lucide="([a-z0-9-]+)"', html))):
        svg = fetch("lucide", name + ".svg")
        if svg is None:
            warn.append(f"icône Lucide introuvable : « {name} » (catalogue : lucide.dev/icons)")
            continue
        inner = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", svg.decode(), flags=re.S)
        icons[name] = re.sub(r"\s*\n\s*", "", inner).strip()
    for key in sorted(set(re.findall(r'data-logo="([^"]+)"', html))):
        uri = logo(key)
        if uri is None:
            warn.append(f"logo introuvable : « {key} » (si:<slug> = simpleicons.org, devicon:<nom> = devicon.dev)")
        else:
            logos[key] = uri
    assets = {"icons": icons, "logos": logos, "logoDark": sorted(k for k in logos if dark_logo(k))}
    fonts = SKILL / "assets" / "design" / "fonts"   # copie générée par bun run plugin (polices de Zinc)
    if fonts.is_dir():
        faces = dstools.style_parts(SKILL / "assets" / "design", dstools.style_of(html), "schemas")[1]
        assets["fontFaces"] = dstools.font_faces(fonts) + faces
    block = ('<script id="diagram-assets">window.DIAGRAM_ASSETS='
             + json.dumps(assets, ensure_ascii=False).replace("</", "<\\/") + "</script>\n")
    html = re.sub(r'<script id="diagram-assets">.*?</script>\s*', "", html, flags=re.S)
    return html.replace('<script id="diagram-engine">', block + '<script id="diagram-engine">', 1), warn


LOOK = ("data-style", "data-accent", "data-neutral")


def dress(html: str, look: dict) -> str:
    """Pose le style, l'accent et le neutre sur <html> (None : l'attribut est retiré)."""
    root = re.search(r"<html\b[^>]*>", html).group(0)
    tag = root
    for name in LOOK:
        tag = re.sub(r"\s+" + name + r'="[^"]*"', "", tag)
        if look.get(name):
            tag = tag.replace("<html", f'<html {name}="{look[name]}"', 1)
    return html.replace(root, tag, 1)


def look_of(target: Path) -> dict:
    """Style, accent et neutre d'un livrable : la balise <html> d'un document, ou les options d'un site.json."""
    text = target.read_text(encoding="utf-8")
    if target.suffix == ".json":
        o = json.loads(text).get("options") or {}
        look = {"data-" + k: o.get(k) for k in ("style", "accent", "neutral")}
    else:
        root = re.search(r"<html\b[^>]*>", dstools.upgrade_style(text))
        root = root.group(0) if root else ""
        look = {n: (re.search(n + r'="([^"]*)"', root) or [None, None])[1] for n in LOOK}
    return complete(look)


def complete(look: dict) -> dict:
    """Panneau n'a pas d'attribut ; un style peut avoir un neutre conseillé (Surligneur : chaud)."""
    if look.get("data-style") == "panneau":
        look["data-style"] = None
    if look.get("data-style") and not look.get("data-neutral"):
        look["data-neutral"] = (dstools.style_names(SKILL / "assets" / "design", "schemas").get(look["data-style"]) or {}).get("neutral")
    return look


def static_check(html: str) -> list:
    """Contrôles du HTML écrit à la main : options reconnues, aucune couleur en dur (les tokens de Zinc seulement)."""
    issues = []
    theme = (SKILL / "assets" / "design" / "theme.css").read_text(encoding="utf-8")
    m = re.search(r"<html\b[^>]*>", html)
    root = m.group(0) if m else ""

    def attr(name):
        a = re.search(r"\b" + name + r'="([^"]*)"', root)
        return a.group(1) if a else None

    if attr("data-theme") == "classique":
        issues.append("<html data-theme=\"classique\"> : thème retiré, supprimer l'attribut (ou lancer scripts/sync.py)")
    if attr("data-schema") not in (None, "s1j", "sj"):
        issues.append(f'data-schema="{attr("data-schema")}" inconnu : rien (S1J, par défaut) ou "sj"')
    issues += dstools.style_parts(SKILL / "assets" / "design", dstools.style_of(html), "schemas")[2]
    accents = dstools.accent_names(theme)
    if attr("data-accent") not in (None, *accents):
        issues.append(f'data-accent="{attr("data-accent")}" inconnu (accents : {", ".join(accents)})')
    for name in ("data-mode", "data-neutral"):
        if attr(name) not in (None, *dstools.OPTIONS[name]):
            issues.append(f'{name}="{attr(name)}" inconnu ({", ".join(sorted(dstools.OPTIONS[name]))})')
    body = re.sub(r'<(style|script) id="diagram-(theme|css|engine|assets)">.*?</\1>', "", html, flags=re.S)
    for style in re.findall(r'\bstyle="([^"]*)"', body):
        if dstools.COLOR_LITERAL.search(style):
            issues.append(f'couleur écrite en dur dans style="{style[:60]}" : un ton k-* ou un token var(--…)')
    for css in re.findall(r"<style>(.*?)</style>", body, flags=re.S):
        if dstools.COLOR_LITERAL.search(re.sub(r"/\*.*?\*/", "", css, flags=re.S)):
            issues.append("couleur écrite en dur dans le <style> de réglages : un token var(--…) (reference.md § Couleurs)")
    for script in re.findall(r"<script>(.*?)</script>", body, flags=re.S):
        for c in re.findall(r'color:\s*"([^"]+)"', script):
            if not re.fullmatch(r"[a-z]+", c):
                issues.append(f'LINKS : color "{c}" écrite en dur — un ton (accent, blue, green, teal, violet, amber, rose, gray, black)')
    return issues


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("html")
    ap.add_argument("-o", "--out", help="chemin du PNG (défaut : à côté du HTML)")
    ap.add_argument("--scale", type=float, default=2, help="résolution du PNG (défaut 2 ; 3 pour une impression)")
    ap.add_argument("--figure", action="store_true", help="schéma seul, sans titre ni marge (figure de livrable)")
    ap.add_argument("--grid", action="store_true", help="quadrillage de coordonnées (placement libre)")
    ap.add_argument("--dark", action="store_true", help="capture en mode sombre (le schéma suit sinon l'appareil)")
    ap.add_argument("--no-bundle", action="store_true", help="ne pas embarquer les ressources")
    ap.add_argument("--no-png", action="store_true", help="embarquer et contrôler seulement")
    ap.add_argument("--style", help="style de Zinc : panneau (défaut), trame, atelier… (references/styles.md)")
    ap.add_argument("--pour", metavar="LIVRABLE", help="document, page, deck (.html) ou site.json qui reçoit la figure")
    args = ap.parse_args()

    src = Path(args.html).resolve()
    warn = []
    if args.pour or args.style:
        html = src.read_text(encoding="utf-8")
        accent = re.search(r'data-accent="([^"]*)"', re.search(r"<html\b[^>]*>", html).group(0))
        look = look_of(Path(args.pour).resolve()) if args.pour else complete(
            {"data-style": args.style, "data-accent": accent and accent.group(1)})
        src.write_text(dress(html, look), encoding="utf-8", newline="\n")
        if args.pour:
            args.figure = True
    if not args.no_bundle:
        html, warn = bundle(sync.apply(src.read_text(encoding="utf-8"))[0])
        src.write_text(html, encoding="utf-8", newline="\n")
    warn += static_check(src.read_text(encoding="utf-8"))
    browser = dstools.find_browser()
    if not browser:
        sys.exit("render.py : aucun Chrome/Edge/Chromium trouvé (définir CHROME_PATH). "
                 "Le HTML a été finalisé mais n'a pas pu être contrôlé : le relire à la main contre la checklist.")
    modes = [k for k in ("figure", "grid", "dark") if getattr(args, k)]
    url = src.as_uri() + "#" + "-".join(modes or ["light"])   # capture en clair sauf --dark
    dom = dstools.chrome(browser, url, "--window-size=4000,1200", "--dump-dom", budget=6000)
    m = re.search(r'<script type="application/json" id="diagram-report">(.*?)</script>', dom, flags=re.S)
    if not m:
        sys.exit('render.py : le moteur n\'a produit aucun rapport (HTML invalide, ou <div class="diagram"> absent).')
    rep = json.loads(m.group(1))
    issues = warn + [i for i in rep["issues"] if not (warn and i.startswith(("icône Lucide", "logo non chargé")))]
    print(f"Schéma : {rep['blocks']} blocs, {rep['links']} liens, {rep['need']} × {rep['height']} px")
    if not args.no_png:
        shots = [(url, "".join("-" + k for k in modes))]
        if args.pour and not args.dark:   # la paire : le livrable montre celle de son mode
            shots.append((src.as_uri() + "#" + "-".join([*modes, "dark"]), "".join("-" + k for k in [*modes, "dark"])))
        for link, suffix in shots:
            out = src.with_name(src.stem + suffix + ".png")
            if args.out:
                out = Path(args.out).resolve()
                if link != url:
                    out = out.with_name(out.stem + "-dark" + out.suffix)
            dw, dh = rep.get("chrome", [0, 0])  # place prise par la fenêtre simulée du mode headless
            dstools.chrome(browser, link, f"--window-size={rep['need'] + dw},{rep['height'] + dh}",
                           f"--force-device-scale-factor={args.scale:g}", f"--screenshot={out}", budget=6000)
            if not out.exists():
                sys.exit("render.py : la capture a échoué.")
            dstools.crop_png(out, int(rep["height"] * args.scale))
            print(f"PNG    : {out}  ({int(rep['need'] * args.scale)} × {int(rep['height'] * args.scale)} px, ×{args.scale:g})")
        if len(shots) > 1:
            print("Paire claire et sombre : n'écrire que l'image claire dans le livrable, son rendu ajoute la sombre.")
    if issues:
        print(f"Contrôle : {len(issues)} point(s) à corriger")
        for i in issues:
            print("  - " + i)
        sys.exit(2)
    print("Contrôle : OK (liens, libellés, textes, débordements). Relire quand même le PNG.")


if __name__ == "__main__":
    main()
