package com.shop.backend.service;

import com.shop.backend.entity.*;
import com.shop.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class OrderService {

    private final OrderRepository orderRepo;
    private final ProductRepository productRepo;
    private final CartService cartService;

    public OrderService(OrderRepository orderRepo, ProductRepository productRepo, CartService cartService) {
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
        this.cartService = cartService;
    }

    @Transactional
public Order placeOrder(Long userId, String idempotencyKey) {
    // idempotency: if key already used, return existing order
    if (idempotencyKey != null && !idempotencyKey.isBlank()) {
        var existing = orderRepo.findByIdempotencyKey(idempotencyKey);
        if (existing.isPresent()) {
            return existing.get();
        }
    }

    Map<Long, Integer> cart = cartService.getCart(userId);
    if (cart.isEmpty()) {
        throw new IllegalStateException("cart is empty");
    }

    // validate stock for ALL items before touching anything
    Map<Long, Product> products = new HashMap<>();
    for (Map.Entry<Long, Integer> entry : cart.entrySet()) {
        Long productId = entry.getKey();
        int qty = entry.getValue();

        Product p = productRepo.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("product " + productId + " not found"));

        if (p.getStock() < qty) {
            throw new IllegalStateException(
                    "insufficient stock for " + p.getName() + " (available: " + p.getStock() + ", requested: " + qty + ")");
        }
        products.put(productId, p);
    }

    // build order
    Order order = new Order();
    order.setUserId(userId);
    order.setCreatedAt(LocalDateTime.now());
    order.setTotal(0.0);
    order.setIdempotencyKey(idempotencyKey);

    List<OrderItem> items = new ArrayList<>();
    double total = 0;
    for (Map.Entry<Long, Integer> entry : cart.entrySet()) {
        Product p = products.get(entry.getKey());
        int qty = entry.getValue();

        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProductId(p.getId());
        item.setQuantity(qty);
        item.setPriceAtPurchase(p.getPrice());
        items.add(item);

        total += p.getPrice() * qty;

        // decrement stock
        p.setStock(p.getStock() - qty);
        productRepo.save(p);
    }

    order.setTotal(total);
    order.setItems(items);
    Order saved = orderRepo.save(order);

    cartService.clear(userId);
    return saved;
}
    
}