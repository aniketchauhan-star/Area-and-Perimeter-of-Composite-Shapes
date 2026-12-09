#!/usr/bin/env python3
"""Regenerate locales/locales.js from locales/locales.json, and list the
voice-over clips that exist.

    python3 tools/build_locales.py

Every spoken line has a key in locales.json ("en"), and its clip, once
recorded, goes in assets/VO/en/<key>.webm. This script looks in that folder
and writes voiceOver.en.files = { "<key>": "<key>.webm", ... } for every clip
whose key is a line in the locale, so the game plays it (i18n.js only plays
clips listed there; a line without one is typed at the Typer's pace). It
warns about clips whose name matches no key.

Then it writes locales/locales.js, the copy i18n.js reads when the game is
opened from file:// (where the JSON cannot be fetched):

    window.GAME_LOCALES=<the JSON>;

Run it after editing locales.json or adding clips. Its output is committed,
so the game never needs it to play.
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, 'locales', 'locales.json')
JS_PATH = os.path.join(ROOT, 'locales', 'locales.js')
VO_DIR = os.path.join(ROOT, 'assets', 'VO', 'en')


def main():
    with open(JSON_PATH, encoding='utf-8') as f:
        data = json.load(f)

    lines = data.get('en', {})
    clips = {}
    stray = []
    if os.path.isdir(VO_DIR):
        for name in sorted(os.listdir(VO_DIR)):
            key, ext = os.path.splitext(name)
            if ext.lower() != '.webm':
                continue
            if key in lines:
                clips[key] = name
            else:
                stray.append(name)

    vo = data.setdefault('voiceOver', {}).setdefault('en', {})
    vo.setdefault('dir', 'assets/VO/en/')
    vo.setdefault('rev', '1')
    vo['files'] = clips
    vo.setdefault('cues', {})

    with open(JSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')
    with open(JS_PATH, 'w', encoding='utf-8') as f:
        f.write('window.GAME_LOCALES=')
        json.dump(data, f, ensure_ascii=False)
        f.write(';\n')

    print('%d lines, %d clips listed' % (len(lines), len(clips)))
    for name in stray:
        print('warning: assets/VO/en/%s matches no key' % name, file=sys.stderr)


if __name__ == '__main__':
    main()
