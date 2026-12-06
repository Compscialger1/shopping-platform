#!/bin/bash
echo "=== Primary (3306) ==="
mariadb -uroot -p shopdb -e "SELECT COUNT(*) AS orders FROM orders;"
echo "=== Replica (3307) ==="
mariadb -uroot -p -S /var/lib/mysql-replica/mysql.sock shopdb -e "SELECT COUNT(*) AS orders FROM orders;"
echo "=== Replication status ==="
mariadb -uroot -p -S /var/lib/mysql-replica/mysql.sock -e "SHOW SLAVE STATUS\G" | grep -E "Running|Behind"