# 수원대학교 일학습병행 공동훈련센터 홈페이지

수원대학교 고용서비스대학원 일학습병행 공동훈련센터 홈페이지. 방문자는 로그인 없이 열람하고 Q&A 를 쓰며, 관리자만 로그인해 관리합니다.

```
frontend/   React + Vite (SPA)
backend/    Spring Boot 3.5 (Java 21, Gradle Wrapper, JPA, JWT)
deploy/     학교 서버 배포용 Nginx·HTTPS·백업 설정
docs/       DB 설계(erd.md), API 명세(api.md), 관리자 사용 안내(admin-guide.md)
```

## 기능
- **소개 페이지:** 공동훈련센터 소개(`/about`), 일학습병행 소개(`/work-learning`), 훈련과정(`/training`), 입학안내(`/admission`). 관리자가 수정하며, 수정하지 않은 섹션은 `frontend/src/content.js` 기본값을 씁니다.
- **구성원 소개:** 교수·박사·석사·졸업생 프로필과 관리자 등록·수정·삭제. 구성원이 정해지기 전이라 메뉴에서는 숨겨 두었고, `frontend/src/content.js` 의 `SHOW_MEMBERS` 를 `true` 로 바꾸면 보입니다.
- **커뮤니티:** 새소식·자료실·갤러리(관리자 작성), Q&A(누구나 닉네임+비밀번호로 작성·수정·삭제, 비밀글 선택 가능). 검색, 페이지 나눔, 댓글. 새소식·자료실은 첨부파일, 갤러리는 사진 여러 장.
- **관리자(`/admin`):** 로그인, 비밀번호 변경, 구성원 관리, 홈페이지 내용 관리, 게시판 관리(전체 글 검색·상단 고정·삭제, 최근 댓글 삭제).

## 로컬 개발
```bash
# 1) 백엔드 (H2 파일 DB, 포트 8080)
cd backend && ./gradlew bootRun

# 2) 프론트엔드 (포트 5173, /api 는 8080 으로 프록시)
cd frontend && npm install && npm run dev
```
개발용 최초 관리자 계정은 `admin` / `admin1234` 입니다. 학교 서버에서는 `.env` 에 정한 값만 쓰고, 이 기본값으로는 시작되지 않습니다.

테스트: `cd backend && ./gradlew test`

## 학교 서버 배포
서버 한 대에 Docker Compose 로 다섯 가지를 띄웁니다.

| 서비스 | 하는 일 |
|---|---|
| `web` | Nginx. 화면을 보여 주고 `/api`, `/uploads` 를 백엔드로 넘김. HTTPS 처리 |
| `backend` | Spring Boot API. 업로드 파일은 볼륨 `uploads` 에 저장 |
| `db` | PostgreSQL 16. 데이터는 볼륨 `pgdata` |
| `backup` | 매일 DB 와 업로드 파일을 `./backups` 에 저장하고 오래된 것은 지움 |
| `certbot` | (선택) Let's Encrypt 인증서 발급·자동 갱신 |

### 1. 서버 준비
- Linux 서버에 Docker Engine 과 Docker Compose(v2)를 설치합니다.
- 방화벽에서 80, 443 포트를 엽니다.
- 저장소를 서버에 받습니다. 서버가 인터넷에 나갈 수 없으면 아래 '인터넷이 막힌 서버' 를 따릅니다.

### 2. 설정
```bash
cp .env.example .env
vi .env   # DOMAIN, POSTGRES_PASSWORD, JWT_SECRET, ADMIN_PASSWORD 를 채움
```
- `JWT_SECRET` 은 `openssl rand -base64 48` 로 만든 값을 씁니다.
- `.env` 에는 서버 접속 정보와 비밀번호가 들어가므로 **저장소에 올리지 않습니다**(이미 `.gitignore` 에 있음).

### 3. HTTPS 인증서 (둘 중 하나)
- **학교에서 인증서를 받는 경우:** `deploy/certs/fullchain.pem`(인증서 + 중간 인증서), `deploy/certs/privkey.pem`(개인키)로 둡니다.
- **Let's Encrypt 를 쓰는 경우:** 도메인이 이 서버를 가리키고 외부에서 80 포트로 들어올 수 있어야 합니다. `.env` 에 `LETSENCRYPT_EMAIL` 을 적고 4단계에서 `--profile letsencrypt` 를 붙입니다. 90일마다 자동 갱신됩니다.
- 학교 프록시가 HTTPS 를 대신 처리하면 인증서 없이 HTTP 로만 두고, 필요하면 `HTTP_PORT` 를 바꿉니다.

Nginx 는 인증서가 없으면 HTTP 로 시작하고, 인증서가 생기거나 갱신되면 1분 안에 HTTPS 로 바꿉니다. 재시작은 필요 없습니다.

### 4. 실행
```bash
docker compose up -d --build                         # 학교 인증서 또는 HTTP
docker compose --profile letsencrypt up -d --build   # Let's Encrypt
docker compose ps                                    # 상태 확인 (backend, db 가 healthy)
docker compose logs -f backend                       # 로그
```
처음 뜨면 `https://도메인/admin` 에서 `.env` 의 관리자 계정으로 로그인하고, 계정 메뉴에서 비밀번호를 바꿉니다.

### 5. 업데이트
```bash
git pull
docker compose up -d --build
```
DB 와 업로드 파일은 볼륨에 남습니다. 테이블 변경은 백엔드가 시작할 때 자동으로 적용합니다.

### 백업과 복구
- 매일 `BACKUP_HOUR` 시(한국 시간)에 `./backups/db-날짜.dump`, `./backups/uploads-날짜.tar.gz` 가 생기고, `BACKUP_KEEP_DAYS` 일이 지난 것은 지워집니다.
- 서버 고장에 대비해 `./backups` 를 다른 곳(학교 백업 저장소, NAS 등)에도 주기적으로 복사해 두세요.
- 백업 파일은 관리자 비밀번호 해시와 작성자 정보를 담고 있어 root 만 읽을 수 있습니다(폴더 700, 파일 600). 복사할 때는 `sudo` 를 쓰고, 복사한 곳도 외부에 공개되지 않게 관리하세요.
- 지금 바로 백업: `docker compose exec backup /bin/sh /backup.sh now`

복구(예: 2027년 1월 1일 3시 백업으로 되돌리기):
```bash
docker compose stop backend
# DB: 기존 내용을 지우고 백업으로 되돌림
docker compose exec -T db dropdb -U gradschool gradschool
docker compose exec -T db createdb -U gradschool gradschool
docker compose exec -T backup pg_restore --no-owner -d gradschool /backups/db-20270101-0300.dump
# 업로드 파일
docker run --rm -v gradschool_uploads:/data/uploads -v "$PWD/backups:/backups" alpine \
  tar -xzf /backups/uploads-20270101-0300.tar.gz -C /data
docker compose start backend
```

### 인터넷이 막힌 서버
빌드에는 npm, Gradle, Docker Hub 접속이 필요합니다. 서버가 밖으로 나갈 수 없으면 다른 PC 에서 이미지를 만들어 옮깁니다.
```bash
# 인터넷이 되는 PC
docker compose build
docker pull postgres:16-alpine
docker save gradschool/web gradschool/backend postgres:16-alpine | gzip > gradschool-images.tar.gz
# 학교 서버 (저장소 파일과 함께 복사한 뒤)
docker load < gradschool-images.tar.gz
docker compose up -d --no-build
```

### 관리자 비밀번호를 잊었을 때
`.env` 의 `ADMIN_PASSWORD` 는 관리자 계정이 없을 때 처음 한 번만 쓰입니다. 비밀번호를 잊었으면 계정을 지우고 백엔드를 다시 시작해 `.env` 의 계정으로 새로 만듭니다.
```bash
docker compose exec -T db psql -U gradschool -d gradschool -c "delete from admin_user"
docker compose restart backend
```

### 알아 둘 점
- 보안 장치와 기록은 [docs/security.md](docs/security.md) 에 정리되어 있습니다. 관리자 로그인은 같은 아이디로 같은 주소에서 15분 안에 5번(주소를 바꿔 가며 30번) 틀리면 15분 동안 막히며, 백엔드를 다시 시작하면 풀립니다(`docker compose restart backend`).
- 파일당 업로드 한도는 20MB 입니다.
- 같은 글·댓글의 비밀번호를 10분 안에 10번 틀리면 그 글은 10분 동안 비밀번호 확인을 받지 않습니다. Nginx 는 API 요청을 접속 주소별로 초당 20건(순간 60건)까지 받습니다. 학교 프록시 뒤에 두어 모든 방문자가 같은 주소로 들어오면 `deploy/nginx/templates/*.template` 의 `rate` 를 늘리세요.
- HTTPS 포트를 443 이 아닌 값으로 바꾸면 HTTP→HTTPS 이동 주소에 포트가 붙지 않으니, 그런 경우 앞단 프록시에서 HTTPS 를 처리하세요.

## 시연 서버 (Vercel + Render + Neon)
학교 서버 이전 전 시연용입니다. `frontend/vercel.json` 이 `/api`, `/uploads` 를 Render 백엔드로 넘깁니다. 무료 호스팅은 디스크가 휘발성이라 `UPLOAD_DIR` 을 비워 두고 업로드 파일을 DB 에 저장합니다.
