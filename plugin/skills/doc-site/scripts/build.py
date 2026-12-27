#!/usr/bin/env python3
"""Construit une documentation à partir de son dossier source, la contrôle, et capture ses pages.

    python build.py ma-doc/                 # → ma-doc/dist/ma-doc.html (un fichier) ou ma-doc/dist/site/ (plusieurs)
    python build.py ma-doc/ --single        # forcer un seul fichier
    python build.py ma-doc/ --multi         # forcer un fichier par page
    python build.py ma-doc/ --png [--dark]  # + une capture par page (ma-doc/dist/png/), pour relire le rendu

Dossier source :
    ma-doc/site.json      titre, thème, navigation (groupes et ordre des pages), sortie (auto|single|multi)
    ma-doc/pages/*.html   une page par fichier : un fragment HTML qui commence par <h1>, écrit avec les composants
    ma-doc/pages/img/…    images locales, embarquées au build

Sortie « auto » : un seul fichier jusqu'à 10 pages et 1,5 Mo ; au-delà, un fichier par page avec des ressources
partagées (dist/site/assets/). Le contenu des pages n'est jamais modifié ; dist/ est entièrement régénéré.
Code de sortie : 0 = contrôle OK, 2 = problèmes listés (à corriger puis relancer).
"""
import argparse
import html as htmlmod
import json
import re
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dstools  # noqa: E402  (copie générée par bun run plugin, dépôt Zinc)

SKILL = Path(__file__).resolve().parent.parent
ASSETS = SKILL / "assets"
AUTO_MAX_PAGES, AUTO_MAX_BYTES = 10, 1_500_000


def slugify(text: str, used: set) -> str:
    import unicodedata
    s = unicodedata.normalize("NFD", text)
    s = re.sub(r"[̀-ͯ]", "", s).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "section"
    out, i = s, 2
    while out in used:
        out, i = f"{s}-{i}", i + 1
    used.add(out)
    return out


def text_of(fragment: str) -> str:
    t = re.sub(r"<(style|script)\b.*?</\1>", " ", fragment, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", htmlmod.unescape(t)).strip()


def nav_entries(site: dict) -> list:
    """[(groupe ou None, [slugs])] dans l'ordre de site.json."""
    out = []
    for item in site.get("nav", []):
        if isinstance(item, str):
            out.append((None, [item]))
        elif "group" in item:
            out.append((item["group"], list(item.get("pages", []))))
        else:
            out.append((None, [item["page"]]))
    return out


def page_url(slug: str, anchor: str, mode: str) -> str:
    if mode == "single":
        return "#/" + slug + ("/" + anchor if anchor else "")
    return slug + ".html" + ("#" + anchor if anchor else "")


def load(src: Path):
    site = json.loads((src / "site.json").read_text(encoding="utf-8"))
    issues = []
    order = [s for _, slugs in nav_entries(site) for s in slugs]
    files = {p.stem: p for p in sorted((src / "pages").glob("*.html"))}
    for s in order:
        if s not in files:
            issues.append(f"site.json cite la page « {s} » mais pages/{s}.html n'existe pas")
    for s in files:
        if s not in order:
            issues.append(f"pages/{s}.html n'est dans aucune entrée de navigation de site.json")
    if len(set(order)) != len(order):
        issues.append("une page apparaît deux fois dans la navigation")
    titles = {}
    for item in site.get("nav", []):
        if isinstance(item, dict) and "page" in item and "title" in item:
            titles[item["page"]] = item["title"]
    groups = {s: g for g, slugs in nav_entries(site) for s in slugs}
    pages = []
    for s in [s for s in order if s in files]:
        frag = re.sub(r"<!--.*?-->\s*", "", files[s].read_text(encoding="utf-8"), flags=re.S)   # consignes des modèles
        m = re.search(r"<h1\b[^>]*>(.*?)</h1>", frag, flags=re.S)
        title = titles.get(s) or (text_of(m.group(1)) if m else s)
        pages.append({"slug": s, "title": title, "fragment": frag, "file": files[s], "group": groups.get(s)})
    return site, pages, issues


def process_pages(pages: list, mode: str, known: set) -> tuple[list, list]:
    """Ancres des titres, liens @page, images embarquées, index de recherche, contrôles statiques."""
    issues, index = [], []
    slugs = {p["slug"] for p in pages}
    for p in pages:
        frag, s = p["fragment"], p["slug"]
        if re.search(r"<(style|script)\b", frag):
            issues.append(f"page {s} : pas de <style> ni de <script> dans une page (le design est commun)")
        used = set(re.findall(r'\bid="([^"]+)"', frag))

        def heading(m):
            tag, attrs, inner = m.group(1), m.group(2), m.group(3)
            idm = re.search(r'\bid="([^"]+)"', attrs)
            ident = idm.group(1) if idm else slugify(text_of(inner), used)
            if not idm:
                attrs += f' id="{ident}"'
            return f'<{tag}{attrs}>{inner}<a class="anchor" href="{page_url(s, ident, mode)}" aria-hidden="true">#</a></{tag}>'

        frag = re.sub(r"<(h2|h3)\b([^>]*)>(.*?)</\1>", heading, frag, flags=re.S)

        def link(m):
            target, anchor = m.group(1), m.group(2) or ""
            if target not in slugs:
                issues.append(f"page {s} : lien vers une page inconnue « @{target} »")
            return f'href="{page_url(target, anchor, mode)}"'

        frag = re.sub(r'href="@([a-z0-9-]+)(?:#([^"]*))?"', link, frag)
        frag, warn = dstools.inline_images(frag, p["file"].parent)
        issues += [f"page {s} : {w}" for w in warn]
        body = re.sub(r"<(style|script)\b.*?</\1>", "", frag, flags=re.S)
        unknown = set()
        for cls in re.findall(r'\bclass="([^"]*)"', body):
            unknown.update(c for c in cls.split() if c not in known)
        if unknown:
            issues.append(f"page {s} : classe(s) inconnue(s) : " + ", ".join(sorted(unknown)))
        for lang in set(re.findall(r'\bdata-lang="([^"]*)"', body)):
            if lang.lower() not in dstools.LANGS:
                issues.append(f"page {s} : langage de code inconnu « {lang} »")
        for style in re.findall(r'\bstyle="([^"]*)"', body):
            if dstools.COLOR_LITERAL.search(style):
                issues.append(f"page {s} : couleur écrite en dur dans style=\"{style[:50]}\"")
        for t in set(re.findall(r'data-theme="([^"]*)"', body)):
            if t not in known_themes:
                issues.append(f"page {s} : data-theme=\"{t}\" inconnu (un bloc peut être en {' ou '.join(known_themes)})")
        for attr, allowed in dstools.OPTIONS.items():
            for v in set(re.findall(attr + r'="([^"]*)"', body)):
                if v not in allowed:
                    issues.append(f"page {s} : {attr}=\"{v}\" inconnu ({', '.join(sorted(allowed))})")
        old = r'(?<![\w-])(?:code|callout|lead|steps|summary|stats|fold|k-[a-z]+)(?![\w-])'
        if any(re.search(old, c) for c in re.findall(r'\bclass="([^"]*)"', body)):
            issues.append(f"page {s} : anciennes classes (pre.code, callout, lead, steps, k-*) — utiliser celles du catalogue (zn-…)")
        # Index : le haut de la page, puis une entrée par section h2
        parts = re.split(r"(<h2\b[^>]*>.*?</h2>)", frag, flags=re.S)
        index.append({"slug": s, "title": p["title"], "heading": "", "anchor": "", "text": text_of(parts[0])[:1500]})
        for i in range(1, len(parts), 2):
            hid = re.search(r'\bid="([^"]+)"', parts[i]).group(1)
            htxt = text_of(re.sub(r'<a class="anchor".*?</a>', "", parts[i]))
            index.append({"slug": s, "title": p["title"], "heading": htxt, "anchor": hid,
                          "text": text_of(parts[i + 1] if i + 1 < len(parts) else "")[:1500]})
        p["html"] = frag
    return issues, index


def nav_html(site, pages, mode, current=None) -> str:
    titles = {p["slug"]: p["title"] for p in pages}
    out = []
    for group, slugs in nav_entries(site):
        items = "".join(
            f'<li><a class="nav-item{" active" if s == current else ""}" href="{page_url(s, "", mode)}" data-page="{s}"'
            f'{" aria-current=\"page\"" if s == current else ""}>{htmlmod.escape(titles[s])}</a></li>' for s in slugs if s in titles)
        label = f'<p class="nav-label">{htmlmod.escape(group)}</p>' if group else ""
        out.append(f'<div class="nav-group">{label}<ul>{items}</ul></div>')
    return "\n".join(out)


def pager_html(pages, i, mode) -> str:
    links = []
    if i > 0:
        p = pages[i - 1]
        links.append(f'<a class="prev" href="{page_url(p["slug"], "", mode)}"><small>Précédent</small>{htmlmod.escape(p["title"])}</a>')
    if i + 1 < len(pages):
        p = pages[i + 1]
        links.append(f'<a class="next" href="{page_url(p["slug"], "", mode)}"><small>Suivant</small>{htmlmod.escape(p["title"])}</a>')
    return f'<nav class="site-pager" aria-label="Pages voisines">{"".join(links)}</nav>' if links else ""


def page_section(p, i, pages, mode, hidden=False) -> str:
    crumb = f'<p class="site-crumb">{htmlmod.escape(p["group"])}</p>\n' if p.get("group") else ""
    return (f'<section class="site-page zn-prose" data-page="{p["slug"]}"{" hidden" if hidden else ""}>\n'
            f'{crumb}{p["html"]}\n{pager_html(pages, i, mode)}\n</section>')


ICON = {
    "menu": '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    "close": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
}


def icon(name: str) -> str:
    return (f'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[name]}</svg>')


def option_attrs(site) -> str:
    """Options du style (site.json › options) → attributs de <html>."""
    o = site.get("options") or {}
    attrs = {"data-accent": o.get("accent"), "data-tone": o.get("tone"), "data-style": o.get("style"),
             "data-numbering": o.get("numbering"), "data-neutral": o.get("neutral")}
    if attrs["data-style"] == "panneau":
        attrs["data-style"] = None
    elif attrs["data-style"] and not attrs["data-neutral"]:   # le neutre conseillé par le style (Surligneur : chaud)
        attrs["data-neutral"] = (dstools.style_names(ASSETS / "design").get(attrs["data-style"]) or {}).get("neutral")
    if attrs["data-accent"] == "jaune":
        attrs["data-accent"] = None
    return "".join(f' {k}="{htmlmod.escape(v)}"' for k, v in attrs.items() if v)


def shell(site, version, head, nav, sections, footer, tail, mode, current=None) -> str:
    esc = htmlmod.escape
    sub = f'<small>{esc(site["subtitle"])}</small>' if site.get("subtitle") else ""
    page_attr = f' data-page="{current}"' if current else ""
    foot = f'<footer class="site-footer">{esc(footer)}</footer>' if footer else ""
    mark = esc((site.get("mark") or site["title"].strip()[:1]).upper())
    home = page_url(site["_first"], "", mode)
    brand = f'<span class="site-mark" aria-hidden="true">{mark}</span><b>{esc(site["title"])}</b>'
    seg = "".join(f'<button type="button" role="radio" data-mode="{m}" aria-checked="{"true" if m == "auto" else "false"}">{label}</button>'
                  for m, label in (("auto", "Auto"), ("light", "Clair"), ("dark", "Sombre")))
    return f"""<!doctype html>
<html lang="fr" data-ds-version="{version}" data-site-mode="{mode}"{option_attrs(site)}{page_attr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(site['title'])}</title>
{head}
</head>
<body>
<header class="site-bar">
<button type="button" class="site-icon-btn site-bar-menu" aria-label="Ouvrir la navigation">{icon("menu")}</button>
<a class="site-brand" href="{home}">{brand}</a>
<button type="button" class="site-icon-btn site-bar-search" aria-label="Rechercher">{icon("search")}</button>
</header>
<div class="site">
<aside class="site-nav">
<a class="site-brand" href="{home}">{brand}{sub}</a>
<button type="button" class="site-icon-btn site-nav-close" aria-label="Fermer la navigation">{icon("close")}</button>
<div class="site-search"><label class="site-search-field">{icon("search")}<input type="search" placeholder="Rechercher" aria-label="Rechercher"><kbd class="zn-kbd">/</kbd></label><div class="search-results"></div></div>
<nav aria-label="Navigation">
{nav}
</nav>
<div class="site-nav-foot"><span>Thème</span><div class="mode-seg" role="radiogroup" aria-label="Thème">{seg}</div></div>
</aside>
<div class="site-panel">
<main class="site-main">
{sections}
{foot}
</main>
<aside class="site-toc"><p class="site-toc-title">Sur cette page</p><nav aria-label="Sur cette page"></nav></aside>
</div>
</div>
<div class="site-scrim"></div>
{tail}
</body>
</html>
"""


def main():
    global known_themes
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--single", action="store_true", help="un seul fichier HTML")
    g.add_argument("--multi", action="store_true", help="un fichier par page")
    ap.add_argument("--png", action="store_true", help="capture de chaque page (dist/png/)")
    ap.add_argument("--dark", action="store_true", help="avec --png : captures en mode sombre")
    args = ap.parse_args()

    src = Path(args.folder).resolve()
    if not (src / "site.json").exists():
        sys.exit(f"build.py : {src}/site.json introuvable (partir de templates/site/)")
    site, pages, issues = load(src)
    if not pages:
        sys.exit("build.py : aucune page à construire")
    d = ASSETS / "design"
    version = (d / "VERSION").read_text(encoding="utf-8").strip()
    theme_css = (d / "theme.css").read_text(encoding="utf-8")
    comps = (d / "zinc.css").read_text(encoding="utf-8")
    layout = (ASSETS / "site.css").read_text(encoding="utf-8")
    # Moteur : coloration (Prism, seulement s'il y a du code), comportements communs de Zinc · Écrit, puis la doc.
    engine = (d / "ecrit.js").read_text(encoding="utf-8") + "\n" + (ASSETS / "site.js").read_text(encoding="utf-8")
    if any("data-lang=" in p["fragment"] for p in pages):
        engine = (d / "highlight.js").read_text(encoding="utf-8") + "\n" + engine
    opts = site.get("options") or {}
    if "variant" in opts:   # avant Zinc 1.0
        opts["style"] = opts.pop("variant")
    style_css, style_faces, more = dstools.style_parts(d, opts.get("style") or "panneau")
    issues += more
    fonts = dstools.font_faces(d / "fonts") + ("\n" + style_faces if style_faces else "")
    comps += "\n" + style_css
    known_themes = dstools.theme_names(theme_css)
    if "theme" in site:
        issues.append("site.json : le champ « theme » n'existe plus (le style est Zinc · Écrit) — le retirer ; "
                      "le style passe par « options »")
    allowed = {"accent": set(dstools.accent_names(theme_css)), "tone": dstools.OPTIONS["data-tone"],
               "style": set(dstools.style_names(d)), "numbering": dstools.OPTIONS["data-numbering"],
               "neutral": dstools.OPTIONS["data-neutral"]}
    for k, v in opts.items():
        if k not in allowed:
            issues.append(f"site.json : option inconnue « {k} » (options : {', '.join(allowed)})")
        elif v not in allowed[k]:
            issues.append(f"site.json : options.{k} = « {v} » inconnu ({', '.join(sorted(allowed[k]))})")
    # Éléments sur mesure de la doc : custom.css (couleurs en var(--…)) et custom.js, partagés par toutes les pages.
    custom_css = (src / "custom.css").read_text(encoding="utf-8") if (src / "custom.css").exists() else ""
    custom_js = (src / "custom.js").read_text(encoding="utf-8") if (src / "custom.js").exists() else ""
    for i, line in enumerate(custom_css.splitlines(), 1):
        if dstools.COLOR_LITERAL.search(re.sub(r"/\*.*?\*/", "", line)):
            issues.append(f"custom.css:{i} : couleur écrite en dur — utiliser une variable var(--…)")
    layout = layout + ("\n/* ── custom.css de la doc ── */\n" + custom_css if custom_css else "")
    engine = engine + ("\n/* ── custom.js de la doc ── */\n" + custom_js if custom_js else "")
    known = dstools.css_classes(comps, layout) - {"site-page", "site-crumb", "site-toc-fold", "site-pager"}

    wanted = "single" if args.single else "multi" if args.multi else site.get("output", "auto")
    size = sum(len(p["fragment"].encode()) for p in pages) + sum(f.stat().st_size for f in (src / "pages").rglob("*") if f.is_file() and f.suffix != ".html")
    mode = wanted if wanted in ("single", "multi") else ("multi" if len(pages) > AUTO_MAX_PAGES or size > AUTO_MAX_BYTES else "single")
    site["_first"] = pages[0]["slug"]
    more, index = process_pages(pages, mode, known)
    issues += more
    data = {"title": site["title"], "pages": [{"slug": p["slug"], "title": p["title"]} for p in pages], "index": index}
    data_js = "window.SITE=" + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") + ";"

    dist = src / "dist"
    name = site.get("name") or src.name
    for old in (dist / f"{name}.html", dist / "site"):
        if old.is_dir():
            shutil.rmtree(old)
        elif old.exists():
            old.unlink()
    if args.png and (dist / "png").is_dir():   # on ne remplace que les captures du même mode (clair ou sombre)
        for f in (dist / "png").glob("*.png"):
            if f.stem.endswith("-dark") == args.dark:
                f.unlink()
    dist.mkdir(exist_ok=True)
    footer = site.get("footer", "")
    targets = []   # (fichier, slug)
    if mode == "single":
        head = "\n".join(f'<style id="{i}">\n{c}\n</style>' for i, c in
                         (("ds-fonts", fonts), ("ds-theme", theme_css), ("ds-components", comps), ("site-layout", layout)))
        sections = "\n".join(page_section(p, i, pages, mode, hidden=bool(i)) for i, p in enumerate(pages))
        tail = f'<script id="site-data">{data_js}</script>\n<script id="site-engine">\n{engine}\n</script>'
        out = dist / f"{name}.html"
        out.write_text(shell(site, version, head, nav_html(site, pages, mode), sections, footer, tail, mode), encoding="utf-8", newline="\n")
        targets = [(out, p["slug"]) for p in pages]
    else:
        root = dist / "site"
        (root / "assets").mkdir(parents=True)
        (root / "assets" / "site.css").write_text("\n".join([fonts, theme_css, comps, layout]), encoding="utf-8", newline="\n")
        (root / "assets" / "site-data.js").write_text(data_js, encoding="utf-8", newline="\n")
        (root / "assets" / "site.js").write_text(engine, encoding="utf-8", newline="\n")
        head = '<link rel="stylesheet" href="assets/site.css">'
        tail = '<script src="assets/site-data.js"></script>\n<script src="assets/site.js"></script>'
        for i, p in enumerate(pages):
            section = page_section(p, i, pages, mode)
            f = root / f'{p["slug"]}.html'
            html = shell(site, version, head, nav_html(site, pages, mode, p["slug"]), section, footer, tail, mode, p["slug"])
            html = html.replace(f"<title>{htmlmod.escape(site['title'])}</title>", f"<title>{htmlmod.escape(p['title'])} · {htmlmod.escape(site['title'])}</title>", 1)
            f.write_text(html, encoding="utf-8", newline="\n")
            targets.append((f, p["slug"]))
        if pages[0]["slug"] != "index":   # sinon la première page est déjà index.html
            (root / "index.html").write_text(
                f'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url={pages[0]["slug"]}.html">'
                f'<a href="{pages[0]["slug"]}.html">{htmlmod.escape(site["title"])}</a>', encoding="utf-8", newline="\n")

    # Raccourci à la racine du dossier : ouvrir ma-doc/index.html mène toujours à la doc construite (et pas à une
    # page source de pages/, qui n'est qu'un fragment sans style).
    entry = f"dist/{name}.html" if mode == "single" else "dist/site/index.html"
    (src / "index.html").write_text(
        f'<!doctype html><meta charset="utf-8"><title>{htmlmod.escape(site["title"])}</title>'
        f'<meta http-equiv="refresh" content="0; url={entry}"><a href="{entry}">Ouvrir la documentation</a>', encoding="utf-8", newline="\n")

    print(f"── {name} : {len(pages)} page(s), sortie {'un seul fichier' if mode == 'single' else 'un fichier par page'}"
          f"{'' if wanted == mode else ' (auto)'}")
    print(f"   {targets[0][0] if mode == 'single' else dist / 'site' / 'index.html'}")
    browser = dstools.find_browser()
    if not browser:
        issues.append("aucun Chrome/Edge/Chromium trouvé (CHROME_PATH) : contrôle visuel et PNG impossibles")
    else:
        checked = targets[:1] if mode == "single" else targets
        for f, slug in checked:
            url = f.as_uri() + "?check" + (f"#/{slug}" if mode == "single" else "")
            rep = dstools.report(dstools.chrome(browser, url, "--window-size=1400,900", "--dump-dom"), "site-report")
            if rep is None:
                issues.append(f"{f.name} : le moteur n'a produit aucun rapport (HTML invalide ?)")
            else:
                issues += rep["issues"]
        if args.png:
            pngs = dist / "png"
            pngs.mkdir(exist_ok=True)
            flag = "dark" if args.dark else "light"
            for f, slug in targets:
                route = f"#/{slug}" if mode == "single" else ""
                rep = dstools.report(dstools.chrome(browser, f.as_uri() + "?check&" + flag + route, "--window-size=1400,900", "--dump-dom"), "site-report") or {"height": 1600, "chrome": [0, 0]}
                h = max(900, int(rep["height"]))
                dw, dh = rep.get("chrome", [0, 0])
                out = pngs / f"{slug}{'-dark' if args.dark else ''}.png"
                dstools.chrome(browser, f.as_uri() + "?" + flag + route, f"--window-size={1400 + dw},{h + dh}",
                               "--force-device-scale-factor=1", f"--screenshot={out}")
                if out.exists():
                    dstools.crop_png(out, h)
            print(f"   PNG : {pngs}")
    issues = list(dict.fromkeys(issues))
    if issues:
        print(f"   Contrôle : {len(issues)} point(s) à corriger")
        for i in issues:
            print("     - " + i)
        sys.exit(2)
    print("   Contrôle : OK. Relire quand même le rendu (--png).")


known_themes: list = []

if __name__ == "__main__":
    main()
