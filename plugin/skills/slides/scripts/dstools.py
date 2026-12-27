# Zinc · Écrit 1.4.0 — copie générée par scripts/build-plugin.ts du dépôt Zinc. NE PAS MODIFIER : changer le dépôt (tokens.json, src/, scripts/skills/), puis bun run ecrit && bun run plugin
"""Outils communs aux skills du plugin zinc (documents, pages, doc-site, diagrams, slides).

Source : scripts/skills/dstools.py du dépôt Zinc, copié dans le dossier scripts/ de chaque skill par
scripts/build-plugin.ts (bun run plugin) : on ne le modifie que dans le dépôt, jamais dans une copie.
"""
import base64
import json
import mimetypes
import os
import platform
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

# Langages reconnus par la coloration syntaxique (data-lang) — Prism embarqué dans highlight.js.
LANGS = {"bash", "sh", "shell", "zsh", "console", "powershell", "ps", "ps1", "pwsh", "javascript", "js", "jsx", "typescript",
         "ts", "tsx", "json", "python", "py", "sql", "yaml", "yml", "toml", "ini", "diff", "markdown", "md", "markup", "html",
         "xml", "svg", "css", "rust", "rs", "go", "golang", "docker", "dockerfile", "text", "txt"}
COLOR_LITERAL = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(")


def inject(html: str, marker: str, content: str) -> tuple[str, bool]:
    """Remplace le contenu de <style id="marker"> ou <script id="marker">. Renvoie (html, trouvé)."""
    pattern = re.compile(r'(<(style|script) id="' + re.escape(marker) + r'">).*?(</\2>)', re.S)
    html, n = pattern.subn(lambda m: m.group(1) + "\n" + content.strip() + "\n" + m.group(3), html, count=1)
    return html, bool(n)


FONT_FAMILIES = {"hanken-grotesk": "Hanken Grotesk", "jetbrains-mono": "JetBrains Mono"}


def _face(f: Path, family: str) -> str:
    style = "italic" if "-italic" in f.name else "normal"
    data = base64.b64encode(f.read_bytes()).decode()
    fixed = re.search(r"-(\d00)-", f.name)   # police à graisses fixes : un fichier par graisse
    weight = fixed.group(1) if fixed else "100 900"
    return (f'@font-face{{font-family:"{family}";font-style:{style};font-weight:{weight};font-display:block;'
            f'src:url(data:font/woff2;base64,{data}) format("woff2")}}')


def font_faces(fonts_dir: Path) -> str:
    """@font-face embarquées (base64) des polices du socle : Hanken Grotesk (droit et italique), JetBrains Mono.
    Celles d'un style viennent avec lui (style_parts)."""
    return "\n".join(_face(f, FONT_FAMILIES[k]) for f in sorted(fonts_dir.glob("*.woff2"))
                     for k in FONT_FAMILIES if f.name.startswith(k))


# ── Styles : <html data-style="autocollant">. Panneau, le style par défaut, n'a pas d'attribut. ──

def style_names(design: Path, kind: str = "styles") -> dict:
    """Styles disponibles, id → nom, résumé, neutre, polices : à l'écrit (kind="styles"), ou pour un schéma
    (kind="schemas" : tous les styles de Zinc, ceux d'app compris)."""
    return json.loads((design / kind / f"{kind}.json").read_text(encoding="utf-8"))


def upgrade_style(html: str) -> str:
    """Un document d'avant Zinc 1.0 disait data-variant="surligneur" : c'est devenu data-style."""
    return re.sub(r'(<html\b[^>]*?)\bdata-variant="surligneur"', r'\1data-style="surligneur"', html, count=1)


def style_of(html: str) -> str:
    root = re.search(r"<html\b[^>]*>", html)
    m = re.search(r'\bdata-style="([^"]*)"', root.group(0)) if root else None
    return m.group(1) if m else "panneau"


def style_parts(design: Path, name: str, kind: str = "styles") -> tuple[str, str, list[str]]:
    """(css, @font-face, problèmes) d'un style : à mettre après les composants. Vide pour Panneau."""
    known = style_names(design, kind)
    if name not in known:
        return "", "", [f'data-style="{name}" inconnu ici (styles : {", ".join(known)} ; references/styles.md)']
    sheet = design / kind / f"{name}.css"
    if not sheet.exists():
        return "", "", []
    faces = "\n".join(_face(design / "fonts" / f["file"], f["family"]) for f in known[name]["fonts"])
    return sheet.read_text(encoding="utf-8"), faces, []


def with_style(blocks: dict, html: str, design: Path) -> tuple[dict, list[str]]:
    """Les blocs communs, complétés par le style du document : lui seul est embarqué, avec ses polices."""
    css, faces, issues = style_parts(design, style_of(html))
    return {**blocks, "ds-fonts": blocks["ds-fonts"] + ("\n" + faces if faces else ""),
            "ds-components": blocks["ds-components"] + ("\n" + css if css else "")}, issues


def font_face(path: Path, family: str = "Inter") -> str:
    data = base64.b64encode(path.read_bytes()).decode()
    return (f'@font-face{{font-family:{family};font-style:normal;font-weight:100 900;font-display:block;'
            f'src:url(data:font/woff2;base64,{data}) format("woff2")}}')


def _data_uri(f: Path) -> str:
    mime = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
    return "data:" + mime + ";base64," + base64.b64encode(f.read_bytes()).decode()


def inline_images(html: str, base: Path) -> tuple[str, list[str]]:
    """Embarque les images locales (<img src="fichier.png">) en data: URI. Renvoie (html, avertissements).

    - Une image qui a sa version sombre à côté d'elle (fichier-dark.png : la paire de `diagrams --pour`) l'embarque
      aussi : le livrable montre celle de son mode, et le papier garde la claire.
    - Le nom du fichier reste dans data-fichier : au rendu suivant, l'image est relue si le fichier est toujours là.
    """
    warn = []
    night = re.compile(r'<img\b[^>]*\bclass="zn-nuit"[^>]*>')
    kept_dark = {re.search(r'data-fichier="([^"]*)"', t).group(1): t for t in night.findall(html)}   # si les fichiers ont disparu
    html = night.sub("", html)   # reposée plus bas

    def attr(tag, name):
        m = re.search(r'\s' + name + r'="([^"]*)"', tag)
        return m.group(1) if m else None

    def repl(m):
        tag, src = m.group(0), attr(m.group(0), "src")
        if src is None or src.startswith("#"):
            return tag
        if src.startswith("http"):
            warn.append(f"image distante (le document ne sera pas autonome) : {src}")
            return tag
        kept = attr(tag, "data-fichier")
        if src.startswith("data:"):
            if not kept or not (base / kept).resolve().exists():
                return tag + (kept_dark.get(kept) or "")
            src = kept
        f = (base / src).resolve()
        if not f.exists():
            warn.append(f"image introuvable : {src}")
            return tag
        tag = re.sub(r'\s(?:data-fichier|src)="[^"]*"', "", tag)
        tag = re.sub(r'\sclass="([^"]*)"', lambda c: (lambda k: f' class="{k}"' if k else "")(" ".join(x for x in c.group(1).split() if x != "zn-jour")), tag)
        dark = f.with_name(f.stem + "-dark" + f.suffix)
        put = f' data-fichier="{src}" src="{_data_uri(f)}"'
        if not dark.exists():
            return tag.replace("<img", "<img" + put, 1)
        cls = attr(tag, "class")
        light = re.sub(r'\sclass="[^"]*"', "", tag).replace("<img", f'<img class="{(cls + " ") if cls else ""}zn-jour"' + put, 1)
        return light + f'<img class="zn-nuit" data-theme="dark" alt="{attr(tag, "alt") or ""}" data-fichier="{src}" src="{_data_uri(dark)}">'

    return re.sub(r"<img\b[^>]*>", repl, html), warn


def theme_names(theme_css: str) -> list[str]:
    """Valeurs reconnues de data-theme sur un bloc : light, dark."""
    return sorted(set(re.findall(r'\[data-theme="([a-z0-9-]+)"\]', theme_css)))


def accent_names(theme_css: str) -> list[str]:
    """Accents reconnus (data-accent sur <html>) ; « jaune » est celui par défaut."""
    return ["jaune"] + sorted(set(re.findall(r'\[data-accent="([a-z0-9-]+)"\]', theme_css)))


# Options du style Zinc · Écrit (voir catalogue.md) : valeurs reconnues des attributs, pour les contrôles.
OPTIONS = {"data-tone": {"epure"}, "data-numbering": {"simple"},
           "data-mode": {"light", "dark"}, "data-neutral": {"ardoise", "pur", "chaud"}}


def css_classes(*css: str) -> set[str]:
    """Classes déclarées dans des feuilles de style (pour repérer les classes inconnues d'un document)."""
    out = set()
    for c in css:
        c = re.sub(r"/\*.*?\*/", "", c, flags=re.S)
        c = re.sub(r"url\([^)]*\)", "", c)
        for sel in re.findall(r"([^{}]+)\{", c):
            out.update(re.findall(r"\.(-?[A-Za-z_][\w-]*)", sel))
    return out


def find_browser() -> str | None:
    env = os.environ.get("CHROME_PATH")
    if env and Path(env).exists():
        return env
    system, candidates = platform.system(), []
    if system == "Windows":
        for base in filter(None, [os.environ.get("PROGRAMFILES"), os.environ.get("PROGRAMFILES(X86)"), os.environ.get("LOCALAPPDATA")]):
            candidates += [Path(base) / "Google/Chrome/Application/chrome.exe", Path(base) / "Microsoft/Edge/Application/msedge.exe"]
    elif system == "Darwin":
        candidates += [Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
                       Path("/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"),
                       Path("/Applications/Chromium.app/Contents/MacOS/Chromium")]
    else:
        candidates += [Path("/opt/google/chrome/chrome")]
        for base in [os.environ.get("PLAYWRIGHT_BROWSERS_PATH"), "/opt/pw-browsers", str(Path.home() / ".cache/ms-playwright")]:
            if base and Path(base).exists():
                candidates += sorted(Path(base).glob("chromium-*/chrome-linux*/chrome"), reverse=True)
    for c in candidates:
        if c.exists():
            return str(c)
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "chrome", "msedge"):
        found = shutil.which(name)
        if found:
            return found
    return None


def chrome(browser: str, url: str, *args: str, budget: int = 4000) -> str:
    with tempfile.TemporaryDirectory() as profile:
        cmd = [browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
               "--no-default-browser-check", f"--user-data-dir={profile}", f"--virtual-time-budget={budget}", *args, url]
        if platform.system() == "Linux" and hasattr(os, "geteuid") and os.geteuid() == 0:
            cmd.insert(1, "--no-sandbox")
        try:
            return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180).stdout
        except subprocess.TimeoutExpired:
            return ""   # page bloquée (boucle, ressource injoignable) : l'appelant signale l'absence de rapport


def report(dom: str, marker: str) -> dict | None:
    m = re.search(r'<script type="application/json" id="' + re.escape(marker) + r'">(.*?)</script>', dom, flags=re.S)
    return json.loads(m.group(1)) if m else None


def crop_png(path: Path, rows: int) -> None:
    """Garde les `rows` premières lignes d'un PNG non entrelacé (zlib seulement, sans dépendance).

    Chrome headless capture toute la fenêtre, barre d'outils simulée comprise : la bande du bas est à retirer.
    """
    import struct
    import zlib
    data = path.read_bytes()
    pos, chunks = 8, []
    while pos < len(data):
        n, kind = struct.unpack(">I4s", data[pos:pos + 8])
        chunks.append((kind, data[pos + 8:pos + 8 + n]))
        pos += 12 + n
    w, h, depth, ctype, _, _, interlace = struct.unpack(">IIBBBBB", chunks[0][1])
    if interlace or rows >= h:
        return
    stride = 1 + (w * {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[ctype] * depth + 7) // 8
    raw = zlib.decompress(b"".join(c for k, c in chunks if k == b"IDAT"))[:stride * rows]

    def chunk(kind: bytes, body: bytes) -> bytes:
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body) & 0xFFFFFFFF)

    out = data[:8] + chunk(b"IHDR", struct.pack(">IIBBBBB", w, rows, depth, ctype, 0, 0, 0))
    out += b"".join(chunk(k, c) for k, c in chunks[1:] if k not in (b"IDAT", b"IEND"))
    path.write_bytes(out + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b""))
