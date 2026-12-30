#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""홈 섹션 모듈을 skin.html에 반영한다.

사용법:
  python build_modules.py

modules/<이름>.html 파일 내용으로 skin.html의
<!-- MODULE: <이름> START --> ... <!-- MODULE: <이름> END -->
사이를 교체한다.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
SKIN = ROOT / "skin.html"
MODULES = ROOT / "modules"

def main():
    text = SKIN.read_text(encoding="utf-8")
    for mod in sorted(MODULES.glob("*.html")):
        name = mod.stem
        content = mod.read_text(encoding="utf-8").rstrip("\n")
        pattern = re.compile(
            rf"(<!-- MODULE: {re.escape(name)} START -->\n).*?(\n<!-- MODULE: {re.escape(name)} END -->)",
            re.S,
        )
        new_text, n = pattern.subn(rf"\g<1>{content}\g<2>", text, count=1)
        if n == 0:
            print(f"[skip] {name}: marker not found")
            continue
        text = new_text
        print(f"[ok] {name}")
    SKIN.write_text(text, encoding="utf-8")
    print("done")

if __name__ == "__main__":
    main()
