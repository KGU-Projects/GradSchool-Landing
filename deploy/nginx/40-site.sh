#!/bin/sh
# 인증서가 있으면 HTTPS 설정을, 없으면 HTTP 설정을 만든다.
# 인증서가 새로 생기거나 갱신되면 1분 안에 반영하고, 6시간마다 한 번은 무조건 다시 읽는다.
set -eu
CONF=/etc/nginx/conf.d/site.conf

render() {
  if [ -s /etc/nginx/certs/fullchain.pem ] && [ -s /etc/nginx/certs/privkey.pem ]; then
    SSL_CERT=/etc/nginx/certs/fullchain.pem SSL_KEY=/etc/nginx/certs/privkey.pem
  elif [ -s "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
    SSL_CERT="/etc/letsencrypt/live/$DOMAIN/fullchain.pem" SSL_KEY="/etc/letsencrypt/live/$DOMAIN/privkey.pem"
  else
    SSL_CERT=''
  fi
  if [ -n "$SSL_CERT" ]; then
    export SSL_CERT SSL_KEY
    envsubst '${DOMAIN} ${SSL_CERT} ${SSL_KEY}' < /etc/nginx/site-templates/https.conf.template > "$1"
  else
    envsubst '${DOMAIN}' < /etc/nginx/site-templates/http.conf.template > "$1"
  fi
}

render "$CONF"
echo "site config: $(grep -q 'listen 443' "$CONF" && echo HTTPS || echo HTTP) ($DOMAIN)"

(
  n=0
  while sleep 60; do
    n=$((n + 1))
    render /tmp/site.conf.new
    if ! cmp -s /tmp/site.conf.new "$CONF" || [ $((n % 360)) -eq 0 ]; then
      cp /tmp/site.conf.new "$CONF"
      nginx -t -q && nginx -s reload
    fi
  done
) &
