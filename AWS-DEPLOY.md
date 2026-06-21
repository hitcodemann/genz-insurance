# AWS EC2 Deployment Guide (Manual Steps)

Your EC2 Public IP: **52.207.81.7**

After pushing code to GitHub, SSH into your EC2 and run the commands below.

---

## 1. Connect to EC2 (from your Windows PC)

```powershell
ssh -i "C:\path\to\your-key.pem" ubuntu@52.207.81.7
```

---

## 2. Install Docker (first time only)

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
sudo apt install -y docker-compose-plugin git
exit
```

SSH in again after logout.

---

## 3. Clone your GitHub repo

```bash
git clone https://github.com/hitcodemann/genz-insurance.git
cd genz-insurance
```

---

## 4. Start the app with production settings

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

Wait 5–10 minutes on first run.

---

## 5. Verify

```bash
docker compose ps
curl http://localhost:5000/api/health
```

---

## 6. Open in browser

Share this link with friends:

**http://52.207.81.7:5173**

Demo login: `alex@demo.com` / `password123`

---

## Security Group (AWS Console)

Ensure these inbound rules exist on your EC2 security group:

| Type | Port | Source |
|------|------|--------|
| SSH | 22 | My IP |
| Custom TCP | 5173 | 0.0.0.0/0 |

---

## Useful commands

```bash
# View logs
docker compose logs -f backend

# Restart
docker compose -f docker-compose.yml -f docker-compose.prod.yml down
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d

# Update after git push
git pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

---

## Change secrets before going live

Edit `docker-compose.prod.yml` and set a strong:
- `JWT_SECRET`
- `POSTGRES_PASSWORD` (same in postgres + DATABASE_URL)

Then restart containers.
