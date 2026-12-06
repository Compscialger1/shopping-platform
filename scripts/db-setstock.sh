#!/bin/bash
# Usage: ./db-setstock.sh <product_id> <new_stock>
mariadb -uroot -p shopdb -e "UPDATE products SET stock=$2 WHERE id=$1; SELECT id,name,stock FROM products;"