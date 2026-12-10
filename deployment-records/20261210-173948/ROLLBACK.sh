#!/usr/bin/env bash
set -euo pipefail

prefix=${1:-}
deployment_id=20261210-173948

path() {
  printf '%s%s' "$prefix" "$1"
}

backup=$(path "/opt/xifeng-prototype-new/backups/$deployment_id")
current=$(path "/opt/xifeng-prototype-new/current")
nginx_conf=$(path "/etc/nginx/sites-available/demo.longmowork.top")
service_conf=$(path "/etc/systemd/system/xifeng-portal.service")

test -s "$backup/previous-nginx.conf"
test -f "$backup/previous-current-target"
test -s "$backup/previous-service-state"

cp -a "$backup/previous-nginx.conf" "$nginx_conf"
previous=$(cat "$backup/previous-current-target")
if [ -n "$previous" ]; then
  ln -sfn "$previous" "$current"
else
  rm -f "$current"
fi

if [ "$(cat "$backup/previous-service-state")" = present ]; then
  cp -a "$backup/previous-service.conf" "$service_conf"
else
  rm -f "$service_conf"
fi

if [ -z "$prefix" ]; then
  if [ "$(cat "$backup/previous-service-state")" = present ]; then
    systemctl daemon-reload
    systemctl restart xifeng-portal.service
  else
    systemctl disable --now xifeng-portal.service >/dev/null 2>&1 || true
    systemctl daemon-reload
  fi
  nginx -t
  systemctl reload nginx
fi

printf '%s\n' "Rollback restored deployment state before $deployment_id."
