# Distributed Online Shopping Platform

**Team:** Equipe 2

**Members:**
- ZIOUECHE Hasnaa Nour @jazzdp
- MOUSLI Asma
- DJEDAA Nesrine
- ZEGGOUR Rayane Nazih
- GUETTACHE Mohamed Merouane

**Module:** Systems and Network Administration — M1 RSE  
**University of Algiers 1** — Academic year 2026–2027

---

## Overview

Multi-tier online shopping platform deployed on Rocky Linux:

- **Tier 1 (Frontend):** React + Vite static build served by Nginx on port 80 (stateless)
- **Tier 2 (Application):** 2 × Spring Boot instances on ports 8081 and 8082
- **Tier 3 (Database):** MariaDB primary on 3306 + replica on 3307
- **Load Balancer:** HAProxy on 8080 (source-based balancing + health checks), stats on 8404

## Architecture

Browser -> Nginx :80 -> HAProxy :8080 -> App1 :8081 / App2 :8082 -> MariaDB primary :3306
                                                                       |
                                                                       v replication
                                                                     MariaDB replica :3307

## Repository Structure

backend/          Spring Boot application (Java 25, Gradle)
frontend/         React + Vite frontend
database/         MariaDB replication configs + setup scripts
loadbalancer/     HAProxy configuration
scripts/          Start/stop/failover scripts
docs/             Runbook, API docs, test results

## Features

- Customer authentication (BCrypt-hashed passwords, Bearer token)
- Product catalogue with images
- Shopping cart (add / remove / view)
- Server-side order validation: stock check, no negative stock, idempotency
- Order history + remaining stock
- Health endpoint reporting DB status (/health)
- Operational under failure: app server kill, primary DB failover

## Quick Start (Rocky Linux VM)



    # 1. Clone
    git clone https://github.com/Compscialger1/shopping-platform.git
    cd shopping-platform

    # 2. Database (see TEAM_SETUP.md for full setup)
    mariadb -uroot -p

    # 3. Build backend
    cd backend && ./gradlew clean build -x test
    cp build/libs/backend-0.0.1-SNAPSHOT.jar /opt/app/

    # 4. Copy scripts + config
    cp scripts/*.sh /opt/app/ && chmod +x /opt/app/*.sh
    cp loadbalancer/haproxy.cfg /etc/haproxy/haproxy.cfg

    # 5. Frontend
    cd ../frontend/E-commerce\ Frontend && npm install && npm run build
    cp -r dist/* /usr/share/nginx/html/

    # 6. Start
    /opt/app/start-all.sh
    curl http://localhost:8080/health

## Documentation

- API endpoints: docs/endpoints.md
- VM runbook (test scenarios + demo): docs/runbook-vm.md
- Team setup guide: docs/TEAM_SETUP.md
- Backend tests: docs/tests-backend.md
- Unit tests: docs/junit.md
- Database replication setup: database/VM_DB_SETUP.md

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /health | public | App + DB health (200 up / 503 degraded) |
| POST | /auth/login | public | Login, returns Bearer token |
| POST | /auth/register | public | Create new user |
| GET | /me | Bearer | Current user info |
| GET | /catalog | public | Product list |
| GET | /catalog/{id} | public | Single product |
| GET | /cart | Bearer | View cart |
| POST | /cart/add | Bearer | Add item to cart |
| DELETE | /cart/remove/{id} | Bearer | Remove item from cart |
| POST | /order | Bearer + optional Idempotency-Key | Place order |
| GET | /order/history | Bearer | Order history + stock snapshot |

Full details: docs/endpoints.md

## Testing

Four required scenarios validated on the VM:

1. App server failure — kill an instance, HAProxy removes it, platform stays up
2. Primary DB failover — stop primary, promote replica, apps repointed to 3307, service restored
3. Request distribution — HAProxy stats page shows traffic split across instances
4. Data consistency after failover — orders and stock consistent on promoted replica


## License

Academic project — University of Algiers 1, 2026–2027.
