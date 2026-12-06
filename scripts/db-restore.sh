#!/bin/bash
echo "Starting primary..."
systemctl start mariadb
echo "Point apps back at 3306..."
sed -i 's/3307/3306/' /opt/app/start-app1.sh /opt/app/start-app2.sh
echo "Get master position..."
mariadb -uroot -p -e "SHOW MASTER STATUS\G"
echo "Now run:"
echo "  mariadb -uroot -p -S /var/lib/mysql-replica/mysql.sock -e \"STOP SLAVE; RESET SLAVE ALL; SET GLOBAL read_only=1; CHANGE MASTER TO MASTER_HOST='127.0.0.1', MASTER_PORT=3306, MASTER_USER='repl', MASTER_PASSWORD='replpass', MASTER_LOG_FILE='<file>', MASTER_LOG_POS=<pos>; START SLAVE;\""
echo "  /opt/app/stop-all.sh && sleep 2 && /opt/app/start-all.sh"