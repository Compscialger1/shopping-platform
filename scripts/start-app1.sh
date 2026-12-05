#!/bin/bash
cd /opt/app
java -jar backend-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url="jdbc:mysql://192.168.33.129:3306/shopdb?createDatabaseIfNotExist=true" \
  --spring.datasource.username=shopuser \
  --spring.datasource.password=shoppass \
  --server.port=8081 > /var/log/app1.log 2>&1 &
echo "App1 started on 8081 (PID $!)"
