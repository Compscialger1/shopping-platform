cat > /opt/app/start-app1.sh << 'EOF'
#!/bin/bash
cd /opt/app
java -jar backend-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url="jdbc:mysql://192.168.33.129:3306/shopdb?createDatabaseIfNotExist=true" \
  --spring.datasource.username=shopuser \
  --spring.datasource.password=shoppass \
  --server.port=8081 > /var/log/app1.log 2>&1 &
echo "App1 started on 8081 (PID $!)"
EOF

cat > /opt/app/start-app2.sh << 'EOF'
#!/bin/bash
cd /opt/app
java -jar backend-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url="jdbc:mysql://192.168.33.129:3306/shopdb?createDatabaseIfNotExist=true" \
  --spring.datasource.username=shopuser \
  --spring.datasource.password=shoppass \
  --server.port=8082 > /var/log/app2.log 2>&1 &
echo "App2 started on 8082 (PID $!)"
EOF

cat > /opt/app/start-all.sh << 'EOF'
#!/bin/bash
/opt/app/start-app1.sh
/opt/app/start-app2.sh
systemctl restart haproxy
echo "All services started"
EOF

cat > /opt/app/stop-all.sh << 'EOF'
#!/bin/bash
pkill -f "backend-0.0.1-SNAPSHOT.jar" || true
systemctl stop haproxy
echo "All services stopped"
EOF

cat > /opt/app/kill-app1.sh << 'EOF'
#!/bin/bash
pkill -f "server.port=8081"
echo "App1 killed"
EOF

cat > /opt/app/kill-app2.sh << 'EOF'
#!/bin/bash
pkill -f "server.port=8082"
echo "App2 killed"
EOF

chmod +x /opt/app/*.sh
ls /opt/app/
