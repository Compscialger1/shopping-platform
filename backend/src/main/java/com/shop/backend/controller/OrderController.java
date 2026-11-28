package com.shop.backend.controller;

import com.shop.backend.entity.Order;
import com.shop.backend.entity.User;
import com.shop.backend.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/order")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<?> place(
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            HttpServletRequest req) {
        User user = (User) req.getAttribute("user");
        try {
            Order order = orderService.placeOrder(user.getId(), idempotencyKey);
            return ResponseEntity.ok(order);
        } catch (IllegalStateException | IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }
}