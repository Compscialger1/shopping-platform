# VM Runbook — Recording & Presentation 

## Environment
- VM: Rocky Linux 10 (VMware NAT), IP 192.168.33.129
- SSH: ssh root@192.168.33.129
- MariaDB: 3306, db shopdb, shopuser/shoppass
- App servers: 8081, 8082
- HAProxy: 8080 (traffic), 8404 (stats)
- Scripts: /opt/app/*.sh

## URLs
- Traffic:  http://192.168.33.129:8080
- Stats:    http://192.168.33.129:8404/stats
- App1:     http://192.168.33.129:8081/health
- App2:     http://192.168.33.129:8082/health

## Scenario 0 — Start everything
/opt/app/stop-all.sh
/opt/app/start-all.sh
sleep 15
curl http://localhost:8080/health
Expected: both apps started, haproxy restarted, {"status":"ok","db":"up"}
Stats page: app1 UP, app2 UP

## Scenario 1 — Normal (both up)
1. Run Scenario 0
2. Stats page: both UP
3. Windows: curl http://192.168.33.129:8080/catalog
4. Screenshot stats + catalog output

## Scenario 2 — App server failure (Test 1)
1. Ensure both up
2. /opt/app/kill-app1.sh
3. Wait 6s (fall 3 x inter 2s)
4. Stats page: app1 DOWN, app2 UP
5. Windows: curl http://192.168.33.129:8080/health -> works
6. Screenshot
7. /opt/app/start-app1.sh
8. Wait 5s, stats shows app1 UP again
Talking point: HAProxy removed dead node after 3 failed checks (6s), traffic continued on app2.

## Scenario 3 — Both app servers down
1. Ensure both up
2. /opt/app/kill-app1.sh && /opt/app/kill-app2.sh
3. Wait 6s
4. Stats: both DOWN
5. Windows: curl http://192.168.33.129:8080/health -> 503 / connection refused
Talking point: no backends = platform unavailable. Shows LB is doing its job.
6. /opt/app/start-all.sh

## Scenario 4 — Distribution (Test 3)
1. Ensure both up
2. for i in {1..10}; do curl -s http://localhost:8080/health; echo; done
3. Stats page: ~equal session counts on app1/app2
4. Screenshot
Talking point: roundrobin distributes evenly, health checks exclude dead nodes.

## Stop everything
/opt/app/stop-all.sh

## Troubleshooting
- 8080 fails -> systemctl status haproxy
- stats 503 -> systemctl restart haproxy
- app won't start -> cat /var/log/app1.log
- DB down -> systemctl status mariadb
- config test -> haproxy -c -f /etc/haproxy/haproxy.cfg

## Pre-recording checklist
[ ] SSH works
[ ] stop-all.sh && start-all.sh -> all up
[ ] stats page accessible
[ ] Windows curl 8080/health ok
[ ] recorder running