Endpoints — current state
Base URL: http://localhost:8080

Method	Path	Auth	Body / Headers	Returns
GET	/health	❌ public	—	{"status":"ok","db":"up"} or 503 {"status":"degraded","db":"down"}

POST	/auth/login	❌ public	{"username","password"}	{"token","userId","username"} or 401

GET	/me	✅ Bearer	—	{"userId","username"}

GET	/catalog	❌ public	—	[{id,name,price,stock},...]

GET	/cart	✅ Bearer	—	{"items":[{productId,name,price,quantity,lineTotal}],"total":number}
POST	/cart/add	✅ Bearer	{"productId","quantity"}	updated cart map or 400

DELETE	/cart/remove/{productId}	✅ Bearer	—	updated cart map

POST	/order	✅ Bearer	header Idempotency-Key (optional)	order JSON or 409 (cart empty / insufficient stock)

GET	/order/history	✅ Bearer	—	{"orders":[{orderId,createdAt,total,items[]}],"stock":[{productId,name,stock}]}

Total: 9 endpoints. 3 public, 6 protected.


Extra notes : 
/health — returns 200 {"status":"ok","db":"up"} when DB reachable, 503 {"status":"degraded","db":"down"} when not. Used by HAProxy health checks.

POST /order — if Idempotency-Key provided and already used → returns the existing order (no duplicate). Without key → each call creates a new order.

Errors — all 400/409/500 responses are JSON: {"timestamp","status","error"} via GlobalExceptionHandler.

/order/history — returns user's orders (newest first) + current stock snapshot for all products.

Stock decremented on successful order; cart cleared.