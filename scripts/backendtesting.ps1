#login
curl -X POST http://localhost:8080/auth/login -H "Content-Type: application/json" -d '{"username":"alice","password":"alice123"}'
#output : {"token":"ca41f924-2ba3-40ce-aa87-a72795e9c514","userId":1,"username":"alice"}
#result : pass 
#View empty cart
curl http://localhost:8080/cart -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514"
#output : {"total":0.0,"items":[]}
#result : pass
# Add 2 laptops (productId=1)
curl -X POST http://localhost:8080/cart/add -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514" -H "Content-Type: application/json" -d '{"productId":1,"quantity":2}'
#output : {"1":2}
#result : pass
# Add 1 phone (productId=2)
curl -X POST http://localhost:8080/cart/add -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514" -H "Content-Type: application/json" -d '{"productId":2,"quantity":1}'
#output : {"1":2,"2":1}
#result : pass
#View cart with 2 items
curl http://localhost:8080/cart -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514"
#output : {"total":2599.9700000000003,"items":[{"lineTotal":1999.98,"quantity":2,"productId":1,"price":999.99,"name":"Laptop"},{"lineTotal":599.99,"quantity":1,"productId":2,"price":599.99,"name":"Phone"}]}
#result : pass
#  Remove laptop (productId=1)
curl -X DELETE http://localhost:8080/cart/remove/1 -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514"
#output : {"2":1} 
#result : pass
#View cart after removal
curl http://localhost:8080/cart -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514"
# output: {"total":599.99,"items":[{"lineTotal":599.99,"quantity":1,"productId":2,"price":599.99,"name":"Phone"}]}
#result : pass
#Error: negative quantity
curl -X POST http://localhost:8080/cart/add -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514" -H "Content-Type: application/json" -d '{"productId":1,"quantity":-5}'
#output : "Quantity must be positive"
#result : pass
#Error: product not found
curl -X POST http://localhost:8080/cart/add -H "Authorization: Bearer ca41f924-2ba3-40ce-aa87-a72795e9c514" -H "Content-Type: application/json" -d '{"productId":999,"quantity":1}'
#output : "Product not found"
#result : pass
# No token (unauthenticated)
curl http://localhost:8080/cart
#output : {"error":"missing token"}
#result : pass

# 1. clear any leftover cart first — remove known items
curl -X DELETE http://localhost:8080/cart/remove/1 -H "Authorization: Bearer <token>"
curl -X DELETE http://localhost:8080/cart/remove/2 -H "Authorization: Bearer <token>"

# 2. add 2 laptops
curl -X POST http://localhost:8080/cart/add -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089" -H "Content-Type: application/json" -d '{"productId":1,"quantity":2}'
# output : {"1":2}
# 3. place order → should succeed
curl -X POST http://localhost:8080/order -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089"
# outpit : {"createdAt":"2026-11-28T20:42:51.994584","id":1,"idempotencyKey":null,"items":[{"id":1,"priceAtPurchase":999.99,"productId":1,"quantity":2}],"total":1999.98,"userId":1}
# 4. cart should now be empty
curl http://localhost:8080/cart -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089"
#output : {"items":[],"total":0.0}
# 5. stock for laptop should be 8 (was 10)
curl http://localhost:8080/catalog
# output : [{"id":1,"name":"Laptop","price":999.99,"stock":8},{"id":2,"name":"Phone","price":599.99,"stock":25},{"id":3,"name":"Headphones","price":149.99,"stock":50},{"id":4,"name":"Keyboard","price":89.99,"stock":30},{"id":5,"name":"Mouse","price":39.99,"stock":100}]
# 6. try to order again → should fail "cart is empty"
curl -X POST http://localhost:8080/order -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089"
#output : "Cart is empty"
# 7. insufficient stock test: add 999 laptops
curl -X POST http://localhost:8080/cart/add -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089" -H "Content-Type: application/json" -d '{"productId":1,"quantity":999}'
#output : {"1":999}
# 8. try to order → should fail "insufficient stock"
curl -X POST http://localhost:8080/order -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089"
# output : insufficient stock for Laptop (available: 8, requested: 999)

# add 1 mouse
curl -X POST http://localhost:8080/cart/add -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089" -H "Content-Type: application/json" -d '{"productId":5,"quantity":1}'
# output : {"1":999,"5":1}
# FIRST order with key "abc-123"
curl -X POST http://localhost:8080/order -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089" -H "Idempotency-Key: abc-123"
# output : {"createdAt":"2026-11-28T21:15:33.480778","id":2,"idempotencyKey":null,"items":[{"id":2,"priceAtPurchase":39.99,"productId":5,"quantity":1}],"total":39.99,"userId":1}
# SECOND order with SAME key "abc-123" → should return the SAME order id, NOT create a new one
curl -X POST http://localhost:8080/order -H "Authorization: Bearer 365eebfa-65a3-46a7-ab8f-a56d2afc4089" -H "Idempotency-Key: abc-123"
# output : cart is empty
# test health endpoint mysql up
curl http://localhost:8080/health
# output : {"status":"UP"}
# test health endpoint mysql down
# stop mysql container first
curl http://localhost:8080/health
# output : {"status":"degraded","db":"down"}
# test catalog db down 
 curl http://localhost:8080/catalog
 # output : {"status":500,"error":"internal server error","timestamp":"2026-11-30T18:46:09.743813700"}
 