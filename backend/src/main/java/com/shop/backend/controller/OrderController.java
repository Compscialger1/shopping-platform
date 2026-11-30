package com.shop.backend.controller;

import com.shop.backend.entity.Order;
import com.shop.backend.entity.User;
import com.shop.backend.entity.Product;
import com.shop.backend.dto.OrderHistoryItem;
import com.shop.backend.repository.OrderRepository;
import com.shop.backend.repository.ProductRepository;
import com.shop.backend.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/order")
public class OrderController {

    private final OrderService orderService;
    private final OrderRepository orderRepo;
    private final ProductRepository productRepo;

    public OrderController(OrderService orderService,
                           OrderRepository orderRepo,
                           ProductRepository productRepo) {
        this.orderService = orderService;
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
    }
    @PostMapping
        public ResponseEntity<?> place(
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
        HttpServletRequest req) {
    User user = (User) req.getAttribute("user");
    Order order = orderService.placeOrder(user.getId(), idempotencyKey);
    return ResponseEntity.ok(order);
}


    @GetMapping("/history")
    public ResponseEntity<?> history(HttpServletRequest req) {
        User user = (User) req.getAttribute("user");

        var orders = orderRepo.findByUserIdOrderByCreatedAtDesc(user.getId());

        List<Map<String, Object>> result = new ArrayList<>();
        for (var order : orders) {
            List<OrderHistoryItem> items = new ArrayList<>();
            for (var item : order.getItems()) {
                String name = productRepo.findById(item.getProductId())
                        .map(Product::getName)
                        .orElse("(deleted product)");
                items.add(new OrderHistoryItem(
                        item.getProductId(), name, item.getQuantity(), item.getPriceAtPurchase()));
            }
            result.add(Map.of(
                    "orderId", order.getId(),
                    "createdAt", order.getCreatedAt(),
                    "total", order.getTotal(),
                    "items", items
            ));
        }

        List<Map<String, Object>> stock = new ArrayList<>();
        for (var p : productRepo.findAll()) {
            stock.add(Map.of("productId", p.getId(), "name", p.getName(), "stock", p.getStock()));
        }

        return ResponseEntity.ok(Map.of("orders", result, "stock", stock));
    }
}