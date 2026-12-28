# API 명세

모든 API 는 `/api` 아래에 있다. 오류는 상태 코드와 함께 `{"message": "안내 문구"}` 로 돌려준다.
관리자 API 는 로그인으로 받은 토큰을 `Authorization: Bearer {token}` 헤더에 담아 보낸다(유효 8시간).

## 인증
| 메서드 | 경로 | 권한 | 설명 |
|---|---|---|---|
| POST | `/api/auth/login` | 누구나 | `{username, password}` → `{token, username}` |
| GET | `/api/auth/me` | 관리자 | 토큰 확인 |
| PUT | `/api/auth/password` | 관리자 | `{currentPassword, newPassword(8자 이상)}` |

## 홈페이지 내용
| 메서드 | 경로 | 권한 | 설명 |
|---|---|---|---|
| GET | `/api/content` | 누구나 | 저장된 섹션 `{key: JSON}` |
| PUT | `/api/admin/content/{key}` | 관리자 | 섹션 저장. key: site, hero, center, dual, training, admission, faq |
| DELETE | `/api/admin/content/{key}` | 관리자 | 기본값으로 되돌리기 |

## 구성원
| 메서드 | 경로 | 권한 | 설명 |
|---|---|---|---|
| GET | `/api/members` | 누구나 | 공개 구성원 목록 |
| GET | `/api/members/{id}` | 누구나 | 구성원 상세 |
| GET | `/api/admin/members` | 관리자 | 비공개 포함 전체 |
| POST / PUT / DELETE | `/api/admin/members[/{id}]` | 관리자 | 등록·수정·삭제 |

## 게시판
분류: `NOTICE`(새소식), `ARCHIVE`(자료실), `GALLERY`(갤러리), `QNA`(Q&A). `FREE`(자유게시판)는 폐지되어 새 글을 받지 않는다.

| 메서드 | 경로 | 권한 | 설명 |
|---|---|---|---|
| GET | `/api/posts?category=&q=&page=&size=` | 누구나 | 목록(고정 글 먼저, 최신순). 검색은 제목·내용 |
| GET | `/api/posts/{id}` | 누구나 | 상세(사진, 첨부파일, 댓글 포함). 조회수 1 증가. 비밀글은 `X-Password`(글 비밀번호) 또는 관리자만, 아니면 403 |
| POST | `/api/posts` | 누구나 / 관리자 | 작성. 새소식·자료실·갤러리와 상단 고정은 관리자만. 방문자는 `author`, `password(4자 이상)` 필수 |
| PUT | `/api/posts/{id}` | 작성자 비밀번호 / 관리자 | 수정. `imageUrls`, `attachmentUrls` 를 생략하면 기존 값 유지 |
| DELETE | `/api/posts/{id}` | 작성자 비밀번호 / 관리자 | 삭제. 방문자는 `X-Password` 헤더 |
| POST | `/api/posts/{id}/comments` | 누구나 | 댓글 작성. 비밀글에는 `X-Password`(글 비밀번호) 또는 관리자만 |
| DELETE | `/api/posts/{id}/comments/{commentId}` | 작성자 비밀번호 / 관리자 | 댓글 삭제 |
| GET | `/api/admin/comments?page=&size=` | 관리자 | 전체 댓글 최신순(글 제목 포함) |
| PUT | `/api/admin/posts/{id}/pinned` | 관리자 | `{pinned: true/false}` 상단 고정 |

글 작성 본문 예:
```json
{ "category": "ARCHIVE", "title": "2027 모집요강", "content": "첨부 참고", "author": "관리자",
  "attachmentUrls": ["/uploads/3f1c...-uuid"] }
```
- `html: true` 로 보내면 `content` 를 에디터 HTML 로 보고 저장 전에 정리한다. 허용 태그: p, br, strong, b, em, i, u, s, h2, h3, ul, ol, li, blockquote, a(http·https·mailto), img(이 서버의 `/uploads/{id}` 만, 관리자 글만). HTML 은 10만 자, 글자 형식(`html` 생략)은 2만 자까지.
- 갤러리 글은 사진이 1장 이상 필요하다. 본문 사진 또는 예전 방식의 `imageUrls`(최대 20장). 목록 썸네일은 `imageUrls` 첫 장, 없으면 본문 첫 사진이다.
- 첨부파일은 새소식·자료실에만 붙고 최대 10개다. 파일 이름과 크기는 서버가 업로드 기록에서 가져온다.
- `secret: true` 는 Q&A 에서만 비밀글이 된다. 목록에는 제목과 `secret` 표시만 나가고, 검색은 비밀글의 내용을 찾지 않는다.

## 파일
| 메서드 | 경로 | 권한 | 설명 |
|---|---|---|---|
| POST | `/api/admin/uploads` | 관리자 | 사진(jpg, png, webp, gif) → `{url}` |
| POST | `/api/admin/files` | 관리자 | 첨부파일(pdf, hwp, hwpx, doc, docx, xls, xlsx, ppt, pptx, txt, zip, 이미지) → `{url, name, size}` |
| GET | `/uploads/{id}` | 누구나 | 내려받기. 사진은 바로 보이고, 그 외는 원래 이름으로 저장된다 |

- 업로드는 `multipart/form-data` 의 `file` 필드 하나. 파일당 20MB 를 넘으면 413 을 돌려준다.
