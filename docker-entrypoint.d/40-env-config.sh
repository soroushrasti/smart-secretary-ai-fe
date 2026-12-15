#!/bin/sh
set -eu
API_URL="${API_URL:-http://localhost:8000/api/v1}"
printf 'window.__env = { apiUrl: "%s" };\n' "$API_URL" > /usr/share/nginx/html/assets/config.js
