package com.example.food_ordering.controller;

import com.example.food_ordering.dto.OrderRequest;
import com.example.food_ordering.model.Dish;
import com.example.food_ordering.model.Order;
import com.example.food_ordering.model.OrderItem;
import com.example.food_ordering.repository.DishRepository;
import com.example.food_ordering.repository.OrderRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orderRepo;
    private final DishRepository dishRepo;

    public OrderController(OrderRepository orderRepo, DishRepository dishRepo) {
        this.orderRepo = orderRepo;
        this.dishRepo = dishRepo;
    }

    // ============================
    // Place an Order
    // ============================
    @PostMapping
    public ResponseEntity<?> placeOrder(@RequestBody OrderRequest orderRequest) {

        if (orderRequest == null ||
                orderRequest.getItems() == null ||
                orderRequest.getItems().isEmpty())
        {
            return ResponseEntity.badRequest().body("Order items cannot be empty");
        }

        Order order = new Order();
        order.setCustomerName(orderRequest.getCustomerName());
        order.setCustomerPhone(orderRequest.getCustomerPhone());

        double total = 0;
        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderRequest.Item item : orderRequest.getItems()) {

            Dish dish = dishRepo.findById(item.getDishId()).orElse(null);

            if (dish == null) {
                return ResponseEntity.badRequest().body("Dish not found: " + item.getDishId());
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setDishId(dish.getId());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setPrice(dish.getPrice());

            total += dish.getPrice() * item.getQuantity();
            orderItems.add(orderItem);
        }

        // Assign parent relationship
        order.setItems(orderItems);
        order.setTotal(total);

        // Save order
        Order savedOrder = orderRepo.save(order);

        return ResponseEntity.ok(savedOrder);
    }

    // ============================
    // Get all orders (Admin)
    // ============================
    @GetMapping("/all")
    public List<Order> getAllOrders() {
        return orderRepo.findAll();
    }

    // ============================
    // Get single order
    // ============================
    @GetMapping("/{id}")
    public ResponseEntity<?> getOrder(@PathVariable Long id) {
        return orderRepo.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.badRequest().body("Order not found"));
    }
}
