#!/bin/bash
# Setup MariaDB replica on port 3307 (same VM)
set -e

# 1. Create dirs
mkdir -p /var/lib/mysql-replica
chown mysql:mysql /var/lib/mysql-replica

# 2. Replica config (assumes /etc/mysql-replica/replica.cnf exists, see replica.cnf)

# 3. Initialize replica data
mariadb-install-db --user=mysql --datadir=/var/lib/mysql-replica

# 4. Start replica
nohup /usr/libexec/mariadbd --defaults-file=/etc/mysql-replica/replica.cnf --user=mysql > /var/log/mariadb-replica.log 2>&1 &
sleep 5

# 5. Dump primary data to replica
mariadb-dump -uroot -p --single-transaction --master-data=2 --databases shopdb > /tmp/shopdb.sql
mariadb -uroot -p -S /var/lib/mysql-replica/mysql.sock < /tmp/shopdb.sql

# 6. Configure replication (update File/Pos from SHOW MASTER STATUS on primary!)
echo "Now run on primary: SHOW MASTER STATUS\G"
echo "Then: CHANGE MASTER TO MASTER_HOST='127.0.0.1', MASTER_PORT=3306, MASTER_USER='repl', MASTER_PASSWORD='replpass', MASTER_LOG_FILE='<file>', MASTER_LOG_POS=<pos>; START SLAVE;"