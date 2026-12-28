# 화면(React) 빌드 결과를 Nginx 로 서비스하고 /api, /uploads 는 백엔드로 넘긴다
FROM node:24-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM nginx:1.27-alpine
# 접속 기록 시각을 한국 시간(TZ)으로 남기려고 시간대 정보를 넣는다
RUN rm -f /etc/nginx/conf.d/default.conf && apk add --no-cache tzdata
COPY deploy/nginx/site.conf /etc/nginx/snippets/site.conf
COPY deploy/nginx/templates/ /etc/nginx/site-templates/
COPY deploy/nginx/40-site.sh /docker-entrypoint.d/40-site.sh
RUN chmod +x /docker-entrypoint.d/40-site.sh && mkdir -p /var/www/certbot
COPY --from=build /app/dist /usr/share/nginx/html
