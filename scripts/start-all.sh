#!/bin/bash
/opt/app/start-app1.sh
/opt/app/start-app2.sh
systemctl restart haproxy
echo "All services started"
