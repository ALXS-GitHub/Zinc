#!/usr/bin/env python3
"""Finalise et vérifie un document : style Zinc · Écrit et moteur réinjectés, images embarquées, contrôle, PDF/PNG.

    python render.py doc.html            # met le document à niveau + contrôle
    python render.py doc.html --pdf      # + PDF A4 (doc.pdf)
    python render.py doc.html --png      # + capture pleine page (doc.png), pour relire le rendu
    python render.py "dossier/*.html"    # plusieurs documents d'un coup (mise à niveau après un changement de style)

Le fichier HTML est mis à jour sur place : les blocs ds-fonts, ds-theme, ds-components, doc-layout et doc-engine
reçoivent la version courante du style et du moteur ; le contenu du document n'est jamais touché. Les images
locales sont embarquées : le fichier devient autonome (hors ligne, partageable, artifact claude.ai).
Un document s'ouvre en clair (<html data-mode="light"> est posé d'office), avec une bascule Clair / Sombre à l'écran ;
<html data-mode="dark"> le fait s'ouvrir en sombre. L'impression et le PDF sont toujours clairs.
Code de sortie : 0 = contrôle OK, 2 = problèmes listés (à corriger puis relancer).
"""
import argparse
import glob
import html as htmllib
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dstools  # noqa: E402  (copie générée par bun run plugin, dépôt Zinc)

SKILL = Path(__file__).resolve().parent.parent
ASSETS = SKILL / "assets"
MARKERS = ["ds-fonts", "ds-theme", "ds-components", "doc-layout", "doc-engine"]


def blocks() -> dict:
    d = ASSETS / "design"
    return {
        "ds-fonts": dstools.font_faces(d / "fonts"),
        "ds-theme": (d / "theme.css").read_text(encoding="utf-8"),
        "ds-components": (d / "zinc.css").read_text(encoding="utf-8"),
        "highlight": (d / "highlight.js").read_text(encoding="utf-8"),
        "ecrit": (d / "ecrit.js").read_text(encoding="utf-8"),
        "doc-layout": (ASSETS / "document.css").read_text(encoding="utf-8"),
        "doc-engine": (ASSETS / "document.js").read_text(encoding="utf-8"),
    }


def text_of(fragment: str) -> str:
    t = re.sub(r"<[^>]+>", "", fragment)
    return re.sub(r"\s+", " ", htmllib.unescape(t)).strip()


def css_string(s: str) -> str:
    return '"' + s.replace("\\", "").replace('"', "'") + '"'


def page_rule(body: str) -> str:
    """Marges des pages imprimées : titre courant et type (en-tête .doc-run), version · date (pied .doc-end)."""
    parts = []
    m = re.search(r'<div class="doc-run">\s*<b>(.*?)</b>\s*(?:<span>(.*?)</span>)?', body, flags=re.S)
    if m:
        parts.append("@top-left { content: " + css_string(text_of(m.group(1))) + "; }")
        if m.group(2):
            parts.append("@top-right { content: " + css_string(text_of(m.group(2))) + "; }")
    m = re.search(r'<footer class="doc-end">\s*<span>(.*?)</span>', body, flags=re.S)
    if m:
        parts.append("@bottom-left { content: " + css_string(text_of(m.group(1))) + "; }")
    return ("@page { " + " ".join(parts) + " }") if parts else ""


def static_check(html: str, known: set, themes: list, accents: list) -> list:
    issues = []
    m = re.search(r"<html\b[^>]*>", html)
    root = m.group(0) if m else ""
    for attr, allowed in dstools.OPTIONS.items():
        v = re.search(attr + r'="([^"]*)"', root)
        if v and v.group(1) not in allowed:
            issues.append(f'{attr}="{v.group(1)}" inconnu sur <html> (valeurs : {", ".join(sorted(allowed))})')
    a = re.search(r'data-accent="([^"]*)"', root)
    if a and a.group(1) not in accents:
        issues.append(f'data-accent="{a.group(1)}" inconnu (accents : {", ".join(accents)})')
    if 'data-theme="' in root:
        issues.append('data-theme sur <html> : retiré (le style Zinc n\'a pas de thème nommé ; options : data-style, data-tone, data-numbering, data-accent)')
    body = re.sub(r"<(style|script)\b.*?</\1>", "", html, flags=re.S)
    for t in sorted(set(re.findall(r'data-theme="([^"]*)"', body)) - set(themes)):
        issues.append(f'data-theme="{t}" inconnu sur un bloc (valeurs : {", ".join(themes)})')
    unknown = set()
    for cls in re.findall(r'\bclass="([^"]*)"', body):
        unknown.update(c for c in cls.split() if c not in known)
    if unknown:
        issues.append("classe(s) inconnue(s) : " + ", ".join(sorted(unknown)) + " (composants : references/catalogue.md ; structure : references/reference.md)")
    for lang in sorted(set(re.findall(r'\bdata-lang="([^"]*)"', body))):
        if lang.lower() not in dstools.LANGS:
            issues.append(f"langage de code inconnu : « {lang} » (voir references/catalogue.md, Code)")
    if re.search(r'<pre\b[^>]*\bclass="code"', body):
        issues.append('ancien bloc <pre class="code"> : écrire <figure class="zn-code">… <pre><code data-lang="…"> (catalogue, Code)')
    for style in re.findall(r'\bstyle="([^"]*)"', body):
        if dstools.COLOR_LITERAL.search(style):
            issues.append(f"couleur écrite en dur dans style=\"{style[:60]}\" : utiliser un token var(--…)")
    for ident, css in re.findall(r'<style(?: id="([^"]*)")?>(.*?)</style>', html, flags=re.S):
        if ident not in MARKERS and dstools.COLOR_LITERAL.search(re.sub(r"/\*.*?\*/", "", css, flags=re.S)):
            issues.append("couleur écrite en dur dans le <style> du document : utiliser un token var(--…)")
    return issues


def process(src: Path, args, browser, b: dict, version: str, known: set, themes: list, accents: list) -> int:
    html = dstools.upgrade_style(src.read_text(encoding="utf-8"))
    b, issues = dstools.with_style(b, html, ASSETS / "design")
    known = known | dstools.css_classes(b["ds-components"])
    body = re.sub(r"<(style|script)\b.*?</\1>", "", html, flags=re.S)
    needs_code = bool(re.search(r"data-lang=|zn-code|zn-codetabs|zn-step", body))
    for marker in MARKERS:
        content = b[marker]
        if marker == "doc-layout":
            content += "\n" + page_rule(body)
        if marker == "doc-engine" and needs_code:
            content = b["highlight"] + "\n" + b["ecrit"] + "\n" + content   # coloration (Prism) et onglets
        html, found = dstools.inject(html, marker, content)
        if not found:
            issues.append(f'bloc <… id="{marker}"> absent : ce fichier ne vient pas d\'un modèle de templates/')
    # Seulement la vraie balise <html> : les commentaires des feuilles en citent d'autres.
    root = re.search(r"<html\b[^>]*>", html).group(0)
    mode = "dark" if 'data-mode="dark"' in root else "light"
    tag = re.sub(r'\s+data-(ds-version|mode)="[^"]*"', "", root)
    tag = tag.replace("<html", f'<html data-ds-version="{version}" data-mode="{mode}"', 1)
    html = html.replace(root, tag, 1)
    html, warn = dstools.inline_images(html, src.parent)
    # Éléments sur mesure : <style id="doc-custom">. Statiques et imprimables : ni animation, ni script.
    custom = "".join(re.findall(r'<style id="doc-custom">(.*?)</style>', html, flags=re.S))
    if re.search(r"@keyframes|\banimation\s*:|\btransition\s*:", custom):
        issues.append("doc-custom : pas d'animation ni de transition dans un document (il doit s'imprimer tel quel)")
    if re.search(r'<script(?![^>]*id="doc-engine")', re.sub(r'<script type="application/json".*?</script>', "", html, flags=re.S)):
        issues.append("<script> en dehors de doc-engine : un document n'a pas de comportement propre")
    issues += warn + static_check(html, known | dstools.css_classes(custom), themes, accents)
    src.write_text(html, encoding="utf-8", newline="\n")

    print(f"── {src.name}")
    if browser:
        url = src.as_uri()
        rep = dstools.report(dstools.chrome(browser, url + "#check", "--window-size=1100,900", "--dump-dom"), "doc-report")
        if rep is None:
            issues.append("le moteur n'a produit aucun rapport (HTML invalide ?)")
            rep = {"height": 2000, "chrome": [0, 0]}
        else:
            issues += rep["issues"]
        if args.pdf:
            out = src.with_suffix(".pdf")
            dstools.chrome(browser, url, f"--print-to-pdf={out}", "--no-pdf-header-footer", "--print-to-pdf-no-header")
            print(f"   PDF : {out}" if out.exists() else "   PDF : échec de l'impression")
        if args.png:
            out = src.with_suffix(".png")
            dw, dh = rep.get("chrome", [0, 0])
            w, h = 1100, int(rep["height"])
            dstools.chrome(browser, url + "#light", f"--window-size={w + dw},{h + dh}",
                           "--force-device-scale-factor=1", f"--screenshot={out}")
            if out.exists():
                dstools.crop_png(out, h)
                print(f"   PNG : {out}  ({w} × {h} px)")
    else:
        issues.append("aucun Chrome/Edge/Chromium trouvé (CHROME_PATH) : contrôle visuel, PDF et PNG impossibles")
    if issues:
        print(f"   Contrôle : {len(issues)} point(s) à corriger")
        for i in issues:
            print("     - " + i)
        return 2
    print("   Contrôle : OK. Relire quand même le rendu (--png).")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="+", help="document(s) HTML ; motifs * acceptés")
    ap.add_argument("--pdf", action="store_true", help="exporter en PDF A4")
    ap.add_argument("--png", action="store_true", help="capture pleine page (relecture)")
    args = ap.parse_args()

    files = []
    for f in args.files:
        files += [Path(p) for p in sorted(glob.glob(f))] or [Path(f)]
    files = [f.resolve() for f in files if f.suffix == ".html"]
    if not files:
        sys.exit("render.py : aucun fichier .html")
    b = blocks()
    version = (ASSETS / "design" / "VERSION").read_text(encoding="utf-8").strip()
    known = dstools.css_classes(b["ds-components"], b["doc-layout"]) | {"fn", "ref", "unnumbered", "annexes-title", "wide", "no-print"}
    themes = dstools.theme_names(b["ds-theme"])
    accents = dstools.accent_names(b["ds-theme"])
    browser = dstools.find_browser()
    code = 0
    for f in files:
        if not f.exists():
            print(f"── {f.name} : introuvable")
            code = 2
            continue
        code = max(code, process(f, args, browser, b, version, known, themes, accents))
    sys.exit(code)


if __name__ == "__main__":
    main()
