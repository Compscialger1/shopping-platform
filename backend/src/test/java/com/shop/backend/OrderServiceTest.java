package com.shop.backend;

import com.shop.backend.entity.Product;
import com.shop.backend.entity.User;
import com.shop.backend.repository.OrderRepository;
import com.shop.backend.repository.ProductRepository;
import com.shop.backend.repository.UserRepository;
import com.shop.backend.service.CartService;
import com.shop.backend.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class OrderServiceTest {

    @Autowired private OrderService orderService;
    @Autowired private CartService cartService;
    @Autowired private ProductRepository productRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private OrderRepository orderRepo;

    private Long userId;
    private Long productId;

    @BeforeEach
    void setup() {
        User user = userRepo.findByUsername("alice").orElseThrow();
        userId = user.getId();
        productId = productRepo.findAll().get(0).getId();
        cartService.clear(userId);
    }

    @Test
    void placeOrder_decrementsStock() {
        int before = productRepo.findById(productId).orElseThrow().getStock();
        cartService.addItem(userId, productId, 2);

        orderService.placeOrder(userId, "test-key-1");

        int after = productRepo.findById(productId).orElseThrow().getStock();
        assertEquals(before - 2, after);
    }

    @Test
    void placeOrder_rejectsInsufficientStock() {
        cartService.addItem(userId, productId, 99999);

        assertThrows(IllegalStateException.class,
                () -> orderService.placeOrder(userId, "test-key-2"));
    }

    @Test
    void placeOrder_rejectsEmptyCart() {
        assertThrows(IllegalStateException.class,
                () -> orderService.placeOrder(userId, "test-key-3"));
    }

    @Test
    void placeOrder_idempotent() {
        cartService.addItem(userId, productId, 1);

        var order1 = orderService.placeOrder(userId, "same-key");
        var order2 = orderService.placeOrder(userId, "same-key");

        assertEquals(order1.getId(), order2.getId());
        long count = orderRepo.findAll().stream()
                .filter(o -> "same-key".equals(o.getIdempotencyKey()))
                .count();
        assertEquals(1, count);
    }
}