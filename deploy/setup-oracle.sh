#!/usr/bin/env bash
# One-time setup on an Oracle Cloud VM (Oracle Linux 8/9 or Ubuntu 22.04+).
# Run from the project folder:  bash deploy/setup-oracle.sh
set -euo pipefail

echo "==> Installing Node.js 20, Nginx and PM2"
if command -v dnf >/dev/null; then
  sudo dnf module -y reset nodejs || true
  sudo dnf module -y enable nodejs:20
  sudo dnf install -y nodejs nginx
else
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs nginx
fi
sudo npm install -g pm2

echo "==> Installing app dependencies"
npm ci --omit=dev
mkdir -p logs
[ -f .env ] || { cp .env.example .env; echo "   Created .env from .env.example; fill in SMTP settings later."; }

echo "==> Starting the app with PM2 (port 8080)"
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup systemd -u "$USER" --hp "$HOME" | tail -1 | sudo bash || true

echo "==> Opening HTTP/HTTPS in the VM firewall"
if command -v firewall-cmd >/dev/null; then
  sudo firewall-cmd --permanent --add-service=http --add-service=https && sudo firewall-cmd --reload
elif command -v ufw >/dev/null; then
  sudo ufw allow 'Nginx Full' || true
fi
# Oracle Linux SELinux: allow Nginx to proxy to Node
command -v setsebool >/dev/null && sudo setsebool -P httpd_can_network_connect 1 || true

echo
echo "Done. Next:"
echo "  1. Edit deploy/nginx.conf (YOUR_DOMAIN and the /downloads path), then:"
echo "     sudo cp deploy/nginx.conf /etc/nginx/conf.d/portfolio.conf && sudo nginx -t && sudo systemctl enable --now nginx"
echo "  2. In the OCI console, add Ingress rules for TCP 80 and 443 to the VCN security list."
echo "  3. sudo certbot --nginx -d YOUR_DOMAIN   then set FORCE_HTTPS=1 in .env and run: pm2 restart portfolio"
