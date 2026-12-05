Test units for orders : OrderServiceTest in test folder 
 four tests implemented and passed 
 placeOrder_decrementsStock 
 placeOrder_rejectsInsufficientStock() ordering more than stock → IllegalStateException
 placeOrder_rejectsEmptyCart() 
 placeOrder_idempotent() same key twice → one order only