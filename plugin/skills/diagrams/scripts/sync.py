#!/usr/bin/env python3
"""Réinjecte le thème, assets/diagram.css et assets/diagram.js dans des schémas.

    python sync.py                    # templates/ + examples/ du skill
    python sync.py mon-schema.html    # met un schéma existant au niveau du moteur et du thème courants

render.py le fait déjà pour le schéma qu'il rend : ce script sert à en mettre plusieurs à niveau d'un coup.
À lancer après toute modification du moteur, de la charte ou du style Zinc (dans le dépôt Zinc :
bun run ecrit puis bun run plugin, qui recopie assets/design/). Les sources uniques restent assets/ et le dépôt Zinc.
Un ancien schéma est mis à niveau au passage : bloc diagram-theme ajouté, data-theme="classique" retiré de
<html>, zone principale « style=background:#fff » remplacée par la classe .main. Ses teintes k-* restent
valables (elles prennent les tons de Zinc) ; « mis en avant » s'écrit désormais k-accent.
"""
import re
import sys
from pathlib import Path

import dstools

SKILL = Path(__file__).resolve().parent.parent
theme = (SKILL / "assets" / "design" / "theme.css").read_text(encoding="utf-8").strip()
css = (SKILL / "assets" / "diagram.css").read_text(encoding="utf-8").strip()
js = (SKILL / "assets" / "diagram.js").read_text(encoding="utf-8").strip()
version = (SKILL / "assets" / "design" / "VERSION").read_text(encoding="utf-8").strip()


def upgrade(s: str) -> str:
    if '<style id="diagram-theme">' not in s:
        s = s.replace('<style id="diagram-css">', '<style id="diagram-theme"></style>\n<style id="diagram-css">', 1)
    # Zinc · Écrit : plus de thème « classique » (le style est S1J par défaut, data-schema="sj" pour SJ).
    s = re.sub(r'(<html\b[^>]*?)\s+data-theme="classique"', r"\1", s, count=1)
    if re.search(r"<html\b[^>]*\bdata-ds-version=", s):
        s = re.sub(r'(<html\b[^>]*\bdata-ds-version=")[^"]*(")', r"\g<1>" + version + r"\2", s, count=1)
    else:
        s = re.sub(r"<html\b", f'<html data-ds-version="{version}"', s, count=1)
    # Zone principale : plus de blanc écrit en dur (illisible en sombre), une classe à la place.
    def main_zone(m):
        tag = m.group(0)
        if not re.search(r'class="[^"]*\b(group|box)\b', tag) or not re.search(r"background:\s*#fff\b", tag):
            return tag
        tag = re.sub(r"background:\s*#fff\s*;?", "", tag)
        tag = re.sub(r'\s*;\s*"', '"', tag).replace(' style=""', "")
        return re.sub(r'class="([^"]*)"', lambda c: f'class="{c.group(1)} main"', tag, count=1)

    return re.sub(r"<div\b[^>]*>", main_zone, s)


def apply(s: str) -> tuple[str, bool]:
    """Thème, composants et moteur courants dans un schéma, avec la feuille de son style (<html data-style="…">)."""
    s = dstools.upgrade_style(upgrade(s))
    style = dstools.style_parts(SKILL / "assets" / "design", dstools.style_of(s), "schemas")[0].strip()   # vide pour Panneau
    s, a = dstools.inject(s, "diagram-theme", theme)
    s, b = dstools.inject(s, "diagram-css", css + ("\n" + style if style else ""))
    s, c = dstools.inject(s, "diagram-engine", js)
    return s, a and b and c


def main() -> None:
    files = [Path(a) for a in sys.argv[1:]] or (
        sorted((SKILL / "templates").glob("*.html")) + sorted((SKILL / "examples").glob("*.html")))
    for f in files:
        s, ok = apply(f.read_text(encoding="utf-8"))
        f.write_text(s, encoding="utf-8", newline="\n")
        print(("ok      " if ok else "IGNORÉ (marqueurs absents)  ") + str(f))


if __name__ == "__main__":
    main()
