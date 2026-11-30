#!/bin/bash
pkill -f "backend-0.0.1-SNAPSHOT.jar" || true
systemctl stop haproxy
echo "All services stopped"
