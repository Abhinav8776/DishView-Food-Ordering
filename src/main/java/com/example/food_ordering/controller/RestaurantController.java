package com.example.food_ordering.controller;

import com.example.food_ordering.model.Restaurant;
import com.example.food_ordering.repository.RestaurantRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {

    private final RestaurantRepository restaurantRepository;

    public RestaurantController(RestaurantRepository restaurantRepository) {
        this.restaurantRepository = restaurantRepository;
    }

    @GetMapping
    public List<Restaurant> listAll() {
        return restaurantRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Restaurant payload) {
        if (payload == null || payload.getName() == null || payload.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Name is required");
        }
        Restaurant saved = restaurantRepository.save(payload);
        return ResponseEntity.created(URI.create("/api/restaurants/" + saved.getId())).body(saved);
    }
}
