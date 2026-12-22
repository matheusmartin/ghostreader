#!/usr/bin/env python3
"""Prints the skill's rules that one step and one book type need, and no others.

    python3 -I .claude/skills/ghostreader-book/scripts/rules.py main --type ideas
    python3 -I .claude/skills/ghostreader-book/scripts/rules.py chapter --type ideas
    python3 -I .claude/skills/ghostreader-book/scripts/rules.py check --type ideas

  main      the main session: the plan, the agents, the checks of the whole book
  chapter   the agent that reads and writes one chapter
  check     the agent that checks one chapter

DROP lists what a type leaves out; everything else in a file is printed, so a new section is never
lost. A heading in the lists that a file no longer has is an error (exit code 2): fix the list.
The output is long: send it to a file (--out) and read that file in full.
"""
import argparse
import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
ROOT = SKILL.parents[2]
FILES = {'format': ROOT / 'docs/content-format.md', 'skill': SKILL / 'SKILL.md',
         **{n: SKILL / f'references/{n}.md' for n in
            ('guides', 'styles', 'visuals', 'concepts', 'content-rules', 'writing-style', 'verify', 'chapter-agents', 'effort')}}
FIVE = 'True story, Ideas and How-to: the five sections'
SCENES = 'scenes — who is where (Fiction, True story)'
STYLE_ONLY = ['Must carry in every style', 'Research basis', 'No overview chapter', 'Map', 'Recap', 'Recall',
              'Layers', 'The styles file']
# Sections the chapter agent does not need, by type.
DROP = {
    'fiction': {'guides': [FIVE], 'visuals': ['Key moments (Ideas)', 'Story threads (`chart: "threads"`)'],
                'styles': ['Research basis']},
    'true-story': {'guides': ['Ideas', 'How-to'], 'visuals': ['Story threads (`chart: "threads"`)'], 'styles': STYLE_ONLY},
    'ideas': {'guides': ['Fiction', 'True story', 'How-to'], 'format': [SCENES], 'styles': STYLE_ONLY,
              'visuals': ['Scenes (`scenes`)', 'Story threads (`chart: "threads"`)']},
    'how-to': {'guides': ['Fiction', 'True story', 'Ideas'], 'format': [SCENES], 'styles': STYLE_ONLY,
               'visuals': ['Scenes (`scenes`)', 'Story threads (`chart: "threads"`)']},
}
BOOK_LEVEL = ['Book types', 'Hierarchy', 'Book', 'Part']  # content-format.md: the main session writes these


def fail(msg):
    print(f'rules: {msg}', file=sys.stderr)
    sys.exit(2)


def sections(name):
    """(level, heading, text) for each part of a file; '#' lines inside code blocks are not headings."""
    out, fence = [[0, '', []]], False
    for line in FILES[name].read_text().splitlines():
        if line.startswith('```'):
            fence = not fence
        m = None if fence else re.match(r'(#+) (.+)$', line)
        if m:
            out.append([len(m.group(1)), m.group(2).strip(), []])
        out[-1][2].append(line)
    return out


def need(name, headings, have):
    lost = [h for h in headings if h not in have]
    if lost:
        fail(f'{FILES[name]} has no heading {", ".join(repr(h) for h in lost)}: fix the lists in rules.py')


def without(name, drop=()):
    secs = sections(name)
    need(name, drop, [s[1] for s in secs])
    out, skip = [], None
    for level, heading, lines in secs:
        if skip is not None and level > skip:
            continue
        skip = level if heading in drop else None
        if skip is None:
            out += lines
    return '\n'.join(out)


def only(name, keep):
    secs = sections(name)
    need(name, keep, [s[1] for s in secs])
    out, inside = [], None
    for level, heading, lines in secs:
        if inside is not None and level <= inside:
            inside = None
        if inside is None and heading in keep:
            inside = level
        if inside is not None:
            out += lines
    return '\n'.join(out)


def step(start, end):
    """A workflow step of SKILL.md: from its bold title to the next one named."""
    text = FILES['skill'].read_text()
    a, b = text.find(f'\n**{start} · '), text.find(f'\n**{end} · ')
    if not 0 <= a < b:
        fail(f'SKILL.md has no step {start} before step {end}')
    return text[a:b].strip('\n')


def pack(role, kind):
    fiction = kind == 'fiction'
    if role == 'main':
        parts = [('effort', without('effort')), ('chapter-agents', without('chapter-agents')), ('format', only('format', BOOK_LEVEL + ['Chapter'])),
                 ('content-rules', without('content-rules')), ('verify', without('verify'))]
        if fiction:
            parts.append(('styles', only('styles', ['Must carry in every style', 'The styles file'])))
        return parts
    if role == 'check':
        return [('effort', only('effort', ['How to apply the settings'])), ('verify', only('verify', ['3 and 4 · Claims and must carry (fresh eyes)']))]
    drop = DROP[kind]
    return [('effort', without('effort')), ('skill', step('5', '7')),
            ('skill', only('skill', ['Rules in short', 'Common mistakes'])),
            ('content-rules', without('content-rules')),
            ('concepts', without('concepts')),
            ('guides', without('guides', drop.get('guides', ()))),
            ('styles', without('styles', drop.get('styles', ()))),
            ('visuals', without('visuals', drop.get('visuals', ()))),
            ('writing-style', without('writing-style')),
            ('format', without('format', BOOK_LEVEL + drop.get('format', [])))]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('role', choices=['main', 'chapter', 'check'])
    ap.add_argument('--type', required=True, choices=list(DROP))
    ap.add_argument('--out', help='write to this file instead of the screen')
    args = ap.parse_args()
    text = '\n\n'.join(f'<!-- {FILES[n].relative_to(ROOT)} -->\n{t}' for n, t in pack(args.role, args.type)) + '\n'
    if args.out:
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.out).write_text(text)
        print(f'wrote {args.out} ({len(text):,} characters)')
    else:
        print(text, end='')


if __name__ == '__main__':
    main()
