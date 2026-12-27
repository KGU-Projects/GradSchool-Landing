# DB 설계 (ERD)

PostgreSQL 16 기준. 테이블은 서버가 시작될 때 JPA(`ddl-auto: update`)가 만들고,
예전 버전 DB 를 새 코드에 맞추는 변경은 `SchemaMigration` 이 시작 시 적용한다.

```mermaid
erDiagram
    post ||--o{ comment : "댓글"
    post ||--o{ post_image : "갤러리 사진"
    post ||--o{ post_attachment : "첨부파일"
    post_image }o--|| uploaded_file : "url = /uploads/{id}"
    post_attachment }o--|| uploaded_file : "url = /uploads/{id}"
    member }o--o| uploaded_file : "photo_url"

    admin_user {
        bigint id PK
        varchar username UK
        varchar password_hash "BCrypt"
    }
    member {
        bigint id PK
        varchar name
        varchar role "PROFESSOR, PHD, MASTER, ALUMNI"
        varchar title
        varchar field
        varchar email
        varchar phone
        varchar office
        varchar photo_url
        varchar bio
        varchar homepage
        int sort_order
        boolean visible
    }
    post {
        bigint id PK
        varchar category "NOTICE, ARCHIVE, GALLERY, QNA, FREE(폐지)"
        varchar title
        text content
        varchar author
        varchar password_hash "BCrypt, 방문자 수정·삭제용"
        boolean pinned
        boolean secret "Q&A 비밀글"
        int view_count
        timestamp created_at
        timestamp updated_at
    }
    comment {
        bigint id PK
        bigint post_id FK
        varchar author
        varchar password_hash
        varchar content
        timestamp created_at
    }
    post_image {
        bigint post_id FK
        int sort_order
        varchar url
    }
    post_attachment {
        bigint post_id FK
        int sort_order
        varchar url
        varchar name "원래 파일 이름"
        bigint size
    }
    uploaded_file {
        varchar id PK "UUID"
        varchar content_type
        varchar original_name
        bigint size
        bytea data "DB 저장 방식일 때만. 디스크 저장이면 NULL"
    }
    site_content {
        varchar content_key PK "site, hero, center, dual, training, admission, faq"
        text json
    }
```

## 메모
- **파일 저장 위치:** `UPLOAD_DIR` 이 있으면 파일 내용은 그 폴더(학교 서버에서는 Docker 볼륨 `uploads`)에 `{id}` 이름으로 저장하고, `uploaded_file` 에는 정보만 남긴다. 없으면 `data` 컬럼에 저장한다.
- **글 삭제:** 댓글, 사진·첨부 연결은 함께 지워진다. 업로드 파일 자체는 남는다.
- **홈페이지 문구:** 관리자가 저장한 섹션만 `site_content` 에 들어가고, 없는 섹션은 화면의 기본값(`frontend/src/content.js`)을 쓴다.
