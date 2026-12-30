"""index.xml 파싱과 skin.html 의 티스토리 태그 짝을 확인한다."""
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    errors = []
    try:
        root = ET.parse(ROOT / "index.xml").getroot()
        names = {v.findtext("name") for v in root.findall(".//variable")}
        print(f"index.xml ok: variables={len(names)}")
    except ET.ParseError as e:
        errors.append(f"index.xml parse error: {e}")

    html = (ROOT / "skin.html").read_text(encoding="utf-8")
    # 여는 티스토리 태그(<s_xxx>)와 닫는 태그(</s_xxx>) 짝 확인 (자체 종료 태그 제외)
    stack = []
    for m in re.finditer(r"<(/?)(s_[a-z0-9_]+)[^>]*>", html):
        closing, name = m.group(1), m.group(2)
        if closing:
            if not stack or stack[-1] != name:
                errors.append(f"skin.html tag mismatch: </{name}>")
                break
            stack.pop()
        else:
            stack.append(name)
    if stack:
        errors.append(f"skin.html unclosed tags: {stack[:5]}")

    # 변수 사용과 정의 일치 (미사용은 경고만)
    used = set(re.findall(r"\[##_var_([A-Za-z0-9]+)_##\]", html))
    if "names" in locals():
        if used - names:
            errors.append(f"undefined variables: {sorted(used - names)}")
        if names - used:
            print(f"warn: unused variables: {sorted(names - used)}")
    print(f"skin.html ok: vars used={len(used)}")

    if errors:
        print("\n".join(errors))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
