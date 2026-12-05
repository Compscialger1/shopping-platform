#!/bin/bash
# start replica if not running
if ! ss -tlnp | grep -q ':3307'; then
  nohup /usr/libexec/mariadbd --defaults-file=/etc/mysql-replica/replica.cnf --user=mysql > /var/log/mariadb-replica.log 2>&1 &
  sleep 5
fi
/opt/app/start-app1.sh
/opt/app/start-app2.sh
systemctl restart haproxy
systemctl start nginx
echo "All services started"
