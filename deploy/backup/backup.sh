#!/bin/sh
# 매일 BACKUP_HOUR 시(한국 시간)에 DB 와 업로드 파일을 /backups 에 저장하고, BACKUP_KEEP_DAYS 일이 지난 백업은 지운다.
# 지금 바로 한 번 백업: docker compose exec backup /bin/sh /backup.sh now
set -eu
# 백업에는 관리자 비밀번호 해시와 작성자 정보가 들어 있으므로 소유자(root)만 읽게 한다
umask 077
chmod 700 /backups
find /backups -maxdepth 1 -type f \( -name 'db-*' -o -name 'uploads-*' \) -exec chmod 600 {} +

run() {
  ts=$(date +%Y%m%d-%H%M)
  pg_dump -Fc -f "/backups/db-$ts.dump.tmp" && mv "/backups/db-$ts.dump.tmp" "/backups/db-$ts.dump"
  tar -czf "/backups/uploads-$ts.tar.gz" -C /data uploads
  find /backups -maxdepth 1 \( -name 'db-*.dump' -o -name 'uploads-*.tar.gz' \) -mtime "+$BACKUP_KEEP_DAYS" -delete
  echo "backup done: $ts"
}

if [ "${1:-}" = now ]; then run; exit 0; fi

while :; do
  now=$(date +%s)
  next=$(date -d "$(date +%Y-%m-%d) $(printf %02d "$BACKUP_HOUR"):00:00" +%s 2>/dev/null || echo 0)
  [ "$next" -gt "$now" ] || next=$((next + 86400))
  [ "$next" -gt "$now" ] || next=$((now + 86400))
  sleep $((next - now))
  run || echo "backup failed" >&2
done
