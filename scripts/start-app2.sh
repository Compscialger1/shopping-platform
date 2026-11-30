#!/bin/bash
cd /opt/app
java -jar backend-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url="jdbc:mysql://192.168.33.129:3306/shopdb?createDatabaseIfNotExist=true" \
  --spring.datasource.username=shopuser \
  --spring.datasource.password=shoppass \
  --server.port=8082 > /var/log/app2.log 2>&1 &
echo "App2 started on 8082 (PID $!)"
