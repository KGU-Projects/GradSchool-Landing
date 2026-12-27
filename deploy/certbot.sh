#!/bin/sh
# 인증서가 없으면 발급하고(실패하면 1시간 뒤 재시도: 발급 횟수 제한 보호), 12시간마다 갱신을 시도한다(만료 30일 전부터 실제 갱신).
# Nginx 는 새 인증서를 1분 안에 자동으로 읽는다.
set -u
if [ -z "$LETSENCRYPT_EMAIL" ] || [ "$DOMAIN" = localhost ]; then
  echo ".env 에 DOMAIN 과 LETSENCRYPT_EMAIL 을 정해야 Let's Encrypt 인증서를 받을 수 있습니다." >&2
  sleep 3600; exit 1
fi
if [ ! -s "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
  certbot certonly --webroot -w /var/www/certbot -d "$DOMAIN" \
    --email "$LETSENCRYPT_EMAIL" --agree-tos --no-eff-email --non-interactive || { sleep 3600; exit 1; }
fi
while :; do
  sleep 43200
  certbot renew --webroot -w /var/www/certbot --quiet
done
