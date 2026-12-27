#!/usr/bin/env python3
"""Finalise et vérifie une page explicative : style Zinc · Écrit et moteur réinjectés, images embarquées, contrôle, PDF/PNG.

    python render.py page.html                    # met la page à niveau + contrôle
    python render.py page.html --pdf              # + PDF A4 (page.pdf), avec le contrôle des trous
    python render.py page.html --png [--dark]     # + capture pleine page (page.png), pour relire le rendu
    python render.py page.html --png --narrow     # + capture en écran étroit, 500 px (page-narrow.png)
    python render.py "dossier/*.html"             # plusieurs pages d'un coup (mise à niveau après un changement de style)

Le fichier HTML est mis à jour sur place : les blocs ds-fonts (polices de Zinc), ds-theme (thème), ds-components
(composants de Zinc et de l'écrit), page-layout et page-engine reçoivent la version courante du style et du moteur ;
le contenu de la page n'est jamais touché. Les images locales sont embarquées : le fichier devient autonome
(hors ligne, partageable). Code de sortie : 0 = contrôle OK, 2 = problèmes listés (à corriger puis relancer).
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
MARKERS = ["ds-fonts", "ds-theme", "ds-components", "page-layout", "page-engine"]
NO_STYLE = re.compile(r"<(style|script)\b.*?</\1>", re.S)


def blocks() -> dict:
    d = ASSETS / "design"
    return {
        "ds-fonts": dstools.font_faces(d / "fonts"),
        "ds-theme": (d / "theme.css").read_text(encoding="utf-8"),
        "ds-components": (d / "zinc.css").read_text(encoding="utf-8"),
        "highlight": (d / "highlight.js").read_text(encoding="utf-8"),
        "ecrit": (d / "ecrit.js").read_text(encoding="utf-8"),
        "page-layout": (ASSETS / "page.css").read_text(encoding="utf-8"),
        "page-engine": (ASSETS / "page.js").read_text(encoding="utf-8"),
    }


def static_check(html: str, themes: list, accents: list, known: set) -> list:
    issues = []
    m = re.search(r"<html\b[^>]*>", html)
    root = m.group(0) if m else ""
    if 'data-theme="classique"' in root:
        issues.append('<html data-theme="classique"> : ce thème n\'existe plus, écrire <html lang="fr"> '
                      "(options : references/catalogue.md)")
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
            issues.append(f"data-theme inconnu : « {t.group(1)} » (sur un bloc : {', '.join(themes)})")
    for attr, allowed in dstools.OPTIONS.items():
        for v in sorted(set(re.findall(r"\b" + attr + r'="([^"]*)"', root + "".join(tags)))):
            if v not in allowed:
                issues.append(f'{attr}="{v}" inconnu (valeurs : {", ".join(sorted(allowed))})')
    unknown = set()
    for cls in re.findall(r'\bclass="([^"]*)"', body):
        unknown.update(c for c in cls.split() if c not in known)
    if unknown:
        issues.append("classe(s) inconnue(s) : " + ", ".join(sorted(unknown))
                      + " (composants : references/catalogue.md ; outils des pages : references/reference.md)")
    for lang in sorted(set(re.findall(r'\bdata-lang="([^"]*)"', body))):
        if lang.lower() not in dstools.LANGS:
            issues.append(f"langage de code inconnu : « {lang} » (voir references/reference.md, Code)")
    for style in re.findall(r'\bstyle="([^"]*)"', body):
        if dstools.COLOR_LITERAL.search(style):
            issues.append(f'couleur écrite en dur dans style="{style[:60]}" : utiliser un token var(--…)')
    for ident, css in re.findall(r'<style(?: id="([^"]*)")?>(.*?)</style>', html, flags=re.S):
        if ident not in MARKERS and dstools.COLOR_LITERAL.search(re.sub(r"/\*.*?\*/", "", css, flags=re.S)):
            issues.append("couleur écrite en dur dans le <style> de la page : utiliser un token var(--…)")
    return issues


def pdf_fill(pdf: Path, threshold: float = 0.7) -> str:
    """Repère les grands trous du PDF : pages (sauf la dernière) dont le contenu s'arrête avant 70 % de la hauteur."""
    try:
        import pymupdf
    except ImportError:
        return "Trous : contrôle impossible (pip install pymupdf), relire le PDF à l'œil"
    doc = pymupdf.open(pdf)
    low = []
    for i, page in enumerate(doc):
        if i == len(doc) - 1:
            break
        bottoms = [b[3] for b in page.get_text("blocks")] + [img["bbox"][3] for img in page.get_image_info()]
        fill = max(bottoms, default=0) / page.rect.height
        if fill < threshold:
            low.append(f"p.{i + 1} ({fill:.0%})")
    n = len(doc)
    doc.close()
    if not low:
        return f"Trous : aucun ({n} pages, toutes remplies à {threshold:.0%} ou plus)"
    return f"Trous : {', '.join(low)} sur {n} pages, à relire (bloc trop grand repoussé à la page suivante ?)"


def process(src: Path, args, browser, b: dict, version: str, themes: list, accents: list, known: set) -> int:
    html = dstools.upgrade_style(src.read_text(encoding="utf-8"))
    b, issues = dstools.with_style(b, html, ASSETS / "design")
    known = known | dstools.css_classes(b["ds-components"])
    has_code = "data-lang=" in NO_STYLE.sub("", html)
    for marker in MARKERS:
        content = b[marker]
        if marker == "page-engine":   # coloration (Prism) si la page a du code, comportements communs (ecrit.js), moteur
            content = (b["highlight"] + "\n" if has_code else "") + b["ecrit"] + "\n" + content
        html, found = dstools.inject(html, marker, content)
        if not found:
            issues.append(f'bloc <… id="{marker}"> absent : ce fichier ne vient pas d\'un modèle de templates/')
    if re.search(r"<html\b[^>]*\bdata-ds-version=", html):
        html = re.sub(r'(<html\b[^>]*\bdata-ds-version=")[^"]*(")', r"\g<1>" + version + r"\2", html, count=1)
    else:
        html = re.sub(r"<html\b", f'<html data-ds-version="{version}"', html, count=1)
    html, warn = dstools.inline_images(html, src.parent)
    # CSS propre à la page (<style id="page-custom">) : ses classes sont connues, ses couleurs contrôlées comme le reste.
    custom = "".join(re.findall(r'<style id="page-custom">(.*?)</style>', html, flags=re.S))
    issues += warn + static_check(html, themes, accents, known | dstools.css_classes(custom))
    src.write_text(html, encoding="utf-8", newline="\n")

    print(f"── {src.name}")
    if browser:
        url = src.as_uri()
        rep = dstools.report(dstools.chrome(browser, url + "#check", "--window-size=1440,900", "--dump-dom"), "page-report")
        if rep is None:
            issues.append("le moteur n'a produit aucun rapport (HTML invalide ?)")
            rep = {"height": 2000, "chrome": [0, 0]}
        else:
            issues += rep["issues"]
        if args.pdf:
            out = src.with_suffix(".pdf")
            dstools.chrome(browser, url, f"--print-to-pdf={out}", "--no-pdf-header-footer", "--print-to-pdf-no-header")
            print(f"   PDF : {out}" if out.exists() else "   PDF : échec de l'impression")
            if out.exists():
                print("   " + pdf_fill(out))
        if args.png:
            w = 500 if args.narrow else 1440   # 500 px : la plus petite fenêtre de Chrome sans écran (sous 640 px)
            h = int(rep["height"])
            if args.narrow:   # la hauteur dépend de la largeur : on la mesure en écran étroit
                small = dstools.report(dstools.chrome(browser, url + "#check", f"--window-size={w},900", "--dump-dom"), "page-report")
                if small:
                    h = int(small["height"])
                    issues += [i for i in small["issues"] if i.startswith("déborde")]
            suffix = ("-narrow" if args.narrow else "") + ("-dark" if args.dark else "")
            out = src.with_name(src.stem + suffix + ".png")
            dw, dh = rep.get("chrome", [0, 0])
            if args.narrow:
                dw = 0
            dstools.chrome(browser, url + ("#dark" if args.dark else "#light"), f"--window-size={w + dw},{h + dh}",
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
    ap.add_argument("files", nargs="+", help="page(s) HTML ; motifs * acceptés")
    ap.add_argument("--pdf", action="store_true", help="exporter en PDF A4")
    ap.add_argument("--png", action="store_true", help="capture pleine page (relecture)")
    ap.add_argument("--dark", action="store_true", help="avec --png : capture en mode sombre")
    ap.add_argument("--narrow", action="store_true", help="avec --png : capture en écran étroit (500 px)")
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
    known = dstools.css_classes(b["ds-components"], b["page-layout"])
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
