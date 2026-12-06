#!/bin/bash
echo "Stopping primary..."
systemctl stop mariadb
echo "Promoting replica..."
mariadb -uroot -p -S /var/lib/mysql-replica/mysql.sock -e "STOP SLAVE; RESET SLAVE ALL; SET GLOBAL read_only=0;"
mariadb -uroot -p -S /var/lib/mysql-replica/mysql.sock -e "SELECT @@read_only AS read_only;"
echo "Point apps at 3307..."
sed -i 's/3306/3307/' /opt/app/start-app1.sh /opt/app/start-app2.sh
/opt/app/stop-all.sh && sleep 2 && /opt/app/start-all.sh
sleep 15
echo "Done. New primary: 3307"