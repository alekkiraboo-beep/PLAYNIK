#!/usr/bin/env bash
set -Eeuo pipefail
umask 027
DOMAIN=playnik.ru
APP=/var/www/playnik
DATA=/var/lib/playnik
SRC=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
if [[ $EUID -ne 0 ]]; then echo 'Запустите от root'; exit 1; fi
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends python3 python3-venv python3-pip nginx certbot ca-certificates ufw unzip rsync openssl
id playnik >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin playnik
install -d -m 755 "$APP" /var/www/letsencrypt
install -d -o playnik -g playnik -m 700 "$DATA" "$DATA/files"
if [[ "$SRC" != "$APP" ]]; then rsync -a --exclude '.venv' --exclude '__pycache__' "$SRC/" "$APP/"; fi
chown -R root:root "$APP"
chmod -R u=rwX,go=rX "$APP"
python3 -m venv "$APP/.venv"
"$APP/.venv/bin/pip" install --disable-pip-version-check -r "$APP/requirements.txt"
chmod -R u=rwX,go=rX "$APP/.venv"
if [[ ! -f /etc/playnik.env ]]; then
  read -rp 'Email администратора: ' ADMIN_EMAIL
  while true; do read -rsp 'Пароль администратора (от 12 символов): ' ADMIN_PASSWORD; echo; [[ ${#ADMIN_PASSWORD} -ge 12 && ${#ADMIN_PASSWORD} -le 256 ]] && break; done
  read -rsp 'НОВЫЙ ключ Coarena (Enter — подключить позднее): ' COARENA_API_KEY; echo
  read -rsp 'OpenAI API key для изображений (необязательно): ' IMAGE_API_KEY; echo
  read -rsp 'Tavily API key для поиска (необязательно): ' SEARCH_API_KEY; echo
  export ADMIN_EMAIL ADMIN_PASSWORD COARENA_API_KEY IMAGE_API_KEY SEARCH_API_KEY DOMAIN
  "$APP/.venv/bin/python" - <<'PY'
import os
from argon2 import PasswordHasher
keys=['ADMIN_EMAIL','COARENA_API_KEY','IMAGE_API_KEY','SEARCH_API_KEY','DOMAIN']
d={k:os.environ[k] for k in keys};d['ADMIN_PASSWORD_HASH']=PasswordHasher().hash(os.environ['ADMIN_PASSWORD']);d['DATA_DIR']='/var/lib/playnik'
with open('/etc/playnik.env','w',opener=lambda path,flags:os.open(path,flags,0o600)) as f:
 for k,v in d.items():
  if '\n' in v or '\r' in v: raise ValueError('Недопустимый перевод строки')
  f.write(k+'="'+v.replace('\\','\\\\').replace('"','\\"').replace('$','\\$').replace('`','\\`')+'"\n')
PY
  unset ADMIN_PASSWORD COARENA_API_KEY IMAGE_API_KEY SEARCH_API_KEY
fi
chmod 600 /etc/playnik.env
if [[ ! -f "$DATA/vapid.pem" ]]; then
 "$APP/.venv/bin/python" - <<'PY'
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import serialization as s
from pathlib import Path
import base64
p=Path('/var/lib/playnik'); k=ec.generate_private_key(ec.SECP256R1()); (p/'vapid.pem').write_bytes(k.private_bytes(s.Encoding.PEM,s.PrivateFormat.PKCS8,s.NoEncryption()));(p/'vapid.pub').write_text(base64.urlsafe_b64encode(k.public_key().public_bytes(s.Encoding.X962,s.PublicFormat.UncompressedPoint)).decode().rstrip('='))
PY
fi
chown playnik:playnik "$DATA"/vapid.*
chmod 600 "$DATA"/vapid.*
cat > /etc/systemd/system/playnik.service <<'UNIT'
[Unit]
Description=PLAYNIK AI Workspace
After=network-online.target
Wants=network-online.target
[Service]
User=playnik
Group=playnik
WorkingDirectory=/var/www/playnik
EnvironmentFile=/etc/playnik.env
Environment=PYTHONUNBUFFERED=1
Environment=PYTHONDONTWRITEBYTECODE=1
ExecStart=/var/www/playnik/.venv/bin/uvicorn app:app --host 127.0.0.1 --port 8765 --workers 1 --proxy-headers --forwarded-allow-ips 127.0.0.1
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
RestrictSUIDSGID=true
RestrictRealtime=true
LockPersonality=true
ReadWritePaths=/var/lib/playnik
UMask=0077
LimitNOFILE=8192
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now playnik
cat > /etc/nginx/conf.d/playnik-limits.conf <<'NGINX'
limit_req_zone $binary_remote_addr zone=playnik_api:10m rate=12r/s;
limit_conn_zone $binary_remote_addr zone=playnik_conn:10m;
NGINX
cat > /etc/nginx/sites-available/playnik <<'NGINX'
server {
 listen 80;
 listen [::]:80;
 server_name playnik.ru;
 location /.well-known/acme-challenge/ { root /var/www/letsencrypt; }
 location / { return 503; }
}
NGINX
ln -sfn /etc/nginx/sites-available/playnik /etc/nginx/sites-enabled/playnik
rm -f /etc/nginx/sites-enabled/default
systemctl enable --now nginx
systemctl reload nginx
# Сохраняем SSH-доступ (включая активный нестандартный порт).
ufw allow OpenSSH
if [[ -n ${SSH_CONNECTION:-} ]]; then SSHPORT=${SSH_CONNECTION##* }; [[ $SSHPORT =~ ^[0-9]+$ ]] && ufw allow "$SSHPORT/tcp"; fi
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
read -rp 'Email для сертификата Let’s Encrypt: ' CERT_EMAIL
certbot certonly --webroot -w /var/www/letsencrypt -d "$DOMAIN" --non-interactive --agree-tos -m "$CERT_EMAIL" --keep-until-expiring
cat > /etc/nginx/sites-available/playnik <<'NGINX'
server {
 listen 80;
 listen [::]:80;
 server_name playnik.ru;
 location /.well-known/acme-challenge/ { root /var/www/letsencrypt; }
 location / { return 301 https://playnik.ru$request_uri; }
}
server {
 listen 443 ssl http2;
 listen [::]:443 ssl http2;
 server_name playnik.ru;
 ssl_certificate /etc/letsencrypt/live/playnik.ru/fullchain.pem;
 ssl_certificate_key /etc/letsencrypt/live/playnik.ru/privkey.pem;
 ssl_protocols TLSv1.2 TLSv1.3;
 server_tokens off;
 client_max_body_size 21m;
 limit_conn playnik_conn 20;
 add_header Strict-Transport-Security 'max-age=31536000' always;
 add_header X-Content-Type-Options nosniff always;
 add_header X-Frame-Options DENY always;
 add_header Referrer-Policy no-referrer always;
 add_header Permissions-Policy 'camera=(), geolocation=(), microphone=(self)' always;
 add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; worker-src 'self'" always;
 location /api/ {
  limit_req zone=playnik_api burst=30 nodelay;
  proxy_pass http://127.0.0.1:8765;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_set_header X-Forwarded-Proto https;
  proxy_buffering off;
  proxy_read_timeout 180s;
  proxy_send_timeout 180s;
 }
 location / {
  proxy_pass http://127.0.0.1:8765;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_set_header X-Forwarded-Proto https;
 }
}
NGINX
install -d /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\nsystemctl reload nginx\n' > /etc/letsencrypt/renewal-hooks/deploy/playnik-nginx
chmod 755 /etc/letsencrypt/renewal-hooks/deploy/playnik-nginx
systemctl reload nginx
systemctl enable --now certbot.timer
printf '\nPLAYNIK: https://playnik.ru/\nАдмин-панель: https://playnik.ru/admin\nРегистрация закрыта до включения в админ-панели.\n'
