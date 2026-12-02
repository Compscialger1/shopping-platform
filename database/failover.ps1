# Promote the replica to primary
Write-Host "Stopping old primary..."
docker stop db-primary | Out-Null
Write-Host "Promoting db-replica..."
docker exec db-replica mariadb -uroot -prootpass -e "STOP SLAVE; RESET SLAVE ALL; SET GLOBAL read_only=0;"
docker exec db-replica mariadb -uroot -prootpass -e "SELECT @@read_only AS read_only;"
Write-Host "Done. New primary: localhost:3307. Restart the app with jdbc:mysql://localhost:3307/shopdb"
