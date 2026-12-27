#!/usr/bin/env python3
"""Finalise et vérifie une présentation 16:9 : style Zinc · Écrit et moteur réinjectés, images embarquées, contrôle,
PDF et captures.

    python render.py deck.html                    # met le deck à niveau + contrôle
    python render.py deck.html --pdf              # + PDF, une slide par page de 1920 × 1080 (deck.pdf)
    python render.py deck.html --png              # + vue d'ensemble, trois slides par ligne (deck.png), pour relire
    python render.py deck.html --slide 4          # + la slide 4 en taille réelle (deck-04.png) ; --slide all : toutes
    python render.py "dossier/*.html"             # plusieurs decks d'un coup (mise à niveau après un changement de style)

Le fichier HTML est mis à jour sur place : les blocs ds-fonts (polices de Zinc), ds-theme (thème), ds-components
(composants de Zinc et de l'écrit), deck-layout, deck-dark (intercalaires sombres aussi à l'impression) et
deck-engine reçoivent la version courante du style et du moteur ; le contenu du deck n'est jamais touché. Les images
locales sont embarquées : le fichier devient autonome (hors ligne, partageable). Code de sortie : 0 = contrôle OK,
2 = problèmes listés (à corriger puis relancer).
"""
import argparse
import glob
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dstools  # noqa: E402  (copie générée par bun run plugin, dépôt Zinc)

SKILL = Path(__file__).resolve().parent.parent
ASSETS = SKILL / "assets"
MARKERS = ["ds-fonts", "ds-theme", "ds-components", "deck-layout", "deck-dark", "deck-engine"]
NO_STYLE = re.compile(r"<(style|script)\b.*?</\1>", re.S)
W, H = 1920, 1080


def dark_for_print(theme_css: str) -> str:
    """Les valeurs sombres du thème (bloc data-theme="dark", réservé à l'écran) reprises pour l'impression, sur les
    seules slides data-theme="dark" : l'intercalaire reste sombre dans le PDF. Tirées du thème, jamais recopiées."""
    m = re.search(r'@media screen \{\s*:root\[data-mode="dark"\],\s*\[data-theme="dark"\] \{(.*?)\}', theme_css, re.S)
    if not m:
        return "/* thème sans bloc data-theme=\"dark\" : intercalaires clairs à l'impression */"
    return ("/* Généré par scripts/render.py depuis le bloc sombre du thème : intercalaires sombres aussi à l'impression. */\n"
            "@media print {\n  .sl[data-theme=\"dark\"] {" + m.group(1).rstrip() + "\n  }\n}")


def blocks() -> dict:
    d = ASSETS / "design"
    theme = (d / "theme.css").read_text(encoding="utf-8")
    return {
        "ds-fonts": dstools.font_faces(d / "fonts"),
        "ds-theme": theme,
        "ds-components": (d / "zinc.css").read_text(encoding="utf-8"),
        "highlight": (d / "highlight.js").read_text(encoding="utf-8"),
        "ecrit": (d / "ecrit.js").read_text(encoding="utf-8"),
        "deck-layout": (ASSETS / "slides.css").read_text(encoding="utf-8"),
        "deck-dark": dark_for_print(theme),
        "deck-engine": (ASSETS / "slides.js").read_text(encoding="utf-8"),
    }


def static_check(html: str, themes: list, accents: list, known: set) -> list:
    issues = []
    m = re.search(r"<html\b[^>]*>", html)
    root = m.group(0) if m else ""
    if not re.search(r'data-mode="(light|dark)"', root):
        issues.append('<html> sans data-mode : écrire data-mode="light" (ou "dark"), pour que le deck ne change pas '
                      "tout seul avec l'appareil ; la bascule Clair / Sombre est posée par le moteur")
    accent = re.search(r'\bdata-accent="([^"]*)"', root)
    if accent and accent.group(1) not in accents:
        issues.append(f"accent inconnu : « {accent.group(1)} » (disponibles : {', '.join(accents)})")
    body = NO_STYLE.sub("", html)
    tags = re.findall(r"<[a-zA-Z][^>]*>", body)
    for tag in tags:
        if tag.startswith("<html"):
            continue
        t = re.search(r'\bdata-theme="([^"]*)"', tag)
        if t and t.group(1) not in themes:
            issues.append(f"data-theme inconnu : « {t.group(1)} » (sur une slide : {', '.join(themes)})")
    for attr, allowed in dstools.OPTIONS.items():
        for v in sorted(set(re.findall(r"\b" + attr + r'="([^"]*)"', root + "".join(tags)))):
            if v not in allowed:
                issues.append(f'{attr}="{v}" inconnu (valeurs : {", ".join(sorted(allowed))})')
    if dstools.style_of(html) == "surligneur":
        issues.append("le style Surligneur n'a pas de mise en page de slides : garder Panneau, ou un style expressif")
    unknown = set()
    for cls in re.findall(r'\bclass="([^"]*)"', body):
        unknown.update(c for c in cls.split() if c not in known)
    if unknown:
        issues.append("classe(s) inconnue(s) : " + ", ".join(sorted(unknown))
                      + " (mises en page : references/reference.md ; composants : references/catalogue.md)")
    for lang in sorted(set(re.findall(r'\bdata-lang="([^"]*)"', body))):
        if lang.lower() not in dstools.LANGS:
            issues.append(f"langage de code inconnu : « {lang} »")
    for style in re.findall(r'\bstyle="([^"]*)"', body):
        if dstools.COLOR_LITERAL.search(style):
            issues.append(f'couleur écrite en dur dans style="{style[:60]}" : utiliser un token var(--…)')
    for ident, css in re.findall(r'<style(?: id="([^"]*)")?>(.*?)</style>', html, flags=re.S):
        if ident not in MARKERS and dstools.COLOR_LITERAL.search(re.sub(r"/\*.*?\*/", "", css, flags=re.S)):
            issues.append("couleur écrite en dur dans le <style> du deck : utiliser un token var(--…)")
    return issues


def process(src: Path, args, browser, b: dict, version: str, themes: list, accents: list, known: set) -> int:
    html = dstools.upgrade_style(src.read_text(encoding="utf-8"))
    b, issues = dstools.with_style(b, html, ASSETS / "design")
    known = known | dstools.css_classes(b["ds-components"])
    has_code = "data-lang=" in NO_STYLE.sub("", html)
    for marker in MARKERS:
        content = b[marker]
        if marker == "deck-engine":   # coloration (Prism) si le deck a du code, comportements communs (ecrit.js), moteur
            content = (b["highlight"] + "\n" if has_code else "") + b["ecrit"] + "\n" + content
        html, found = dstools.inject(html, marker, content)
        if not found:
            issues.append(f'bloc <… id="{marker}"> absent : ce fichier ne vient pas de templates/deck.html')
    if re.search(r"<html\b[^>]*\bdata-ds-version=", html):
        html = re.sub(r'(<html\b[^>]*\bdata-ds-version=")[^"]*(")', r"\g<1>" + version + r"\2", html, count=1)
    else:
        html = re.sub(r"<html\b", f'<html data-ds-version="{version}"', html, count=1)
    html, warn = dstools.inline_images(html, src.parent)
    custom = "".join(re.findall(r'<style id="deck-custom">(.*?)</style>', html, flags=re.S))
    issues += warn + static_check(html, themes, accents, known | dstools.css_classes(custom))
    src.write_text(html, encoding="utf-8", newline="\n")

    print(f"── {src.name}")
    if browser:
        url = src.as_uri()
        rep = dstools.report(dstools.chrome(browser, url + "#check", f"--window-size={W},{H}", "--dump-dom"), "deck-report")
        n = 0
        if rep is None:
            issues.append("le moteur n'a produit aucun rapport (HTML invalide ?)")
            rep = {"chrome": [0, 0]}
        else:
            issues += rep["issues"]
            n = int(rep.get("slides", 0))
            print(f"   {n} slide(s)")
        dw, dh = rep.get("chrome", [0, 0])
        if args.pdf:
            out = src.with_suffix(".pdf")
            dstools.chrome(browser, url, f"--print-to-pdf={out}", "--no-pdf-header-footer", "--print-to-pdf-no-header")
            print(f"   PDF : {out}" if out.exists() else "   PDF : échec de l'impression")
        if args.png:
            over = dstools.report(dstools.chrome(browser, url + "#overview-check", f"--window-size={W},{H}", "--dump-dom"), "deck-report")
            h = int(over["height"]) if over else H
            out = src.with_suffix(".png")
            dstools.chrome(browser, url + "#overview", f"--window-size={W + dw},{h + dh}", "--force-device-scale-factor=1",
                           f"--screenshot={out}")
            if out.exists():
                dstools.crop_png(out, h)
                print(f"   PNG : {out}  (vue d'ensemble, {W} × {h} px)")
        if args.slide:
            wanted = range(1, n + 1) if args.slide == "all" else [int(x) for x in args.slide.split(",") if x.strip().isdigit()]
            for k in wanted:
                out = src.with_name(f"{src.stem}-{k:02d}.png")
                dstools.chrome(browser, url + f"#slide-{k}", f"--window-size={W + dw},{H + dh}", "--force-device-scale-factor=1",
                               f"--screenshot={out}")
                if out.exists():
                    dstools.crop_png(out, H)
                    print(f"   PNG : {out}")
    else:
        issues.append("aucun Chrome/Edge/Chromium trouvé (CHROME_PATH) : contrôle visuel, PDF et PNG impossibles")
    if issues:
        print(f"   Contrôle : {len(issues)} point(s) à corriger")
        for i in issues:
            print("     - " + i)
        return 2
    print("   Contrôle : OK. Relire quand même le rendu (--png, --slide).")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="+", help="deck(s) HTML ; motifs * acceptés")
    ap.add_argument("--pdf", action="store_true", help="exporter en PDF, une slide par page")
    ap.add_argument("--png", action="store_true", help="vue d'ensemble (relecture)")
    ap.add_argument("--slide", help="capture d'une ou plusieurs slides en taille réelle : 4, 2,5,9 ou all")
    args = ap.parse_args()

    files = []
    for f in args.files:
        files += [Path(p) for p in sorted(glob.glob(f))] or [Path(f)]
    files = [f.resolve() for f in files if f.suffix == ".html"]
    if not files:
        sys.exit("render.py : aucun fichier .html")
    b = blocks()
    version = (ASSETS / "design" / "VERSION").read_text(encoding="utf-8").strip()
    themes = dstools.theme_names(b["ds-theme"])
    accents = dstools.accent_names(b["ds-theme"])
    known = dstools.css_classes(b["ds-components"], b["deck-layout"]) | {"is-current"}
    browser = dstools.find_browser()
    code = 0
    for f in files:
        if not f.exists():
            print(f"── {f.name} : introuvable")
            code = 2
            continue
        code = max(code, process(f, args, browser, b, version, themes, accents, known))
    sys.exit(code)


if __name__ == "__main__":
    main()
