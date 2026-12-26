#!/usr/bin/env bash
set -euo pipefail
umask 077
D=/var/backups/playnik
mkdir -p "$D"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
systemctl stop playnik
trap 'systemctl start playnik; rm -rf "$TMP"' EXIT
cp -a /var/lib/playnik "$TMP/data"
cp -a /etc/playnik.env "$TMP/playnik.env"
systemctl start playnik
trap 'rm -rf "$TMP"' EXIT
tar -C "$TMP" -czf "$D/playnik-$STAMP.tar.gz" data playnik.env
printf '%s\n' "$D/playnik-$STAMP.tar.gz"
