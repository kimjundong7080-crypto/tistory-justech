# tistory-justech

져스텍(JUSTECH) 티스토리 블로그 테마. 깃허브 파일을 jsDelivr CDN 으로 불러오므로, **깃허브만 수정하면 블로그에 반영**된다.

## 구조

| 파일 | 역할 |
|---|---|
| `skin.html` | 티스토리 스킨 HTML. CSS·JS·이미지를 jsDelivr 주소로 불러옴 |
| `style.css` | 테마 CSS (수정 시 바로 반영) |
| `script.js` | 헤더 스크롤, 모바일 메뉴 토글 (수정 시 바로 반영) |
| `images/` | logo.png, favicon.png, hero.webp |
| `index.xml` | 티스토리 스킨 정보와 변수 기본값 |

## 반영 방법

- **CSS·JS·이미지 수정**: `main` 에 커밋·푸시 후 `v1` 태그를 옮긴다.
  ```bash
  git tag -f v1 && git push -f origin v1
  ```
  jsDelivr 가 새 파일을 내보내기까지 수 분 걸린다.
- **skin.html 구조 수정**: 티스토리에는 HTML 이 한 번만 올라가 있다. 구조를 바꾸면 `skin.html` 전체를 티스토리 "스킨 편집 > HTML" 에 다시 붙여넣고 저장한다.

## 티스토리 적용

티스토리 관리 > 꾸미기 > 스킨 변경 > 스킨 등록 으로 스킨을 만들고,
스킨 편집 > HTML 에 `skin.html` 전체를 붙여넣고 저장한 뒤 "적용" 한다.
CSS·파일 업로드는 필요 없다. CSS·JS·이미지는 모두 이 저장소에서 온다.

## CDN 주소

```
https://cdn.jsdelivr.net/gh/kimjundong7080-crypto/tistory-justech@main/style.css
https://cdn.jsdelivr.net/gh/kimjundong7080-crypto/tistory-justech@main/script.js
https://cdn.jsdelivr.net/gh/kimjundong7080-crypto/tistory-justech@main/images/logo.png
```

## 검증

로컬에서 `python scripts/verify.py` 를 실행한다. `index.xml` 파싱, `skin.html` 태그 짝, 변수 사용을 확인한다.
