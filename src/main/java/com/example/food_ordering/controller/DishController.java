package com.example.food_ordering.controller;

import com.example.food_ordering.model.Dish;
import com.example.food_ordering.model.Restaurant;
import com.example.food_ordering.repository.DishRepository;
import com.example.food_ordering.repository.RestaurantRepository;
import com.example.food_ordering.service.StorageService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/dishes")
public class DishController {

    private final DishRepository dishRepo;
    private final RestaurantRepository restRepo;
    private final StorageService storageService;

    public DishController(DishRepository dishRepo,
                          RestaurantRepository restRepo,
                          StorageService storageService) {
        this.dishRepo = dishRepo;
        this.restRepo = restRepo;
        this.storageService = storageService;
    }

    // Get all dishes
    @GetMapping
    public List<Dish> getAllDishes() {
        return dishRepo.findAll();
    }

    // Get dishes by restaurant ID
    @GetMapping("/restaurant/{restaurantId}")
    public List<Dish> getDishesByRestaurant(@PathVariable Long restaurantId) {
        return dishRepo.findByRestaurantId(restaurantId);
    }

    // Add a dish for a restaurant (with reel upload)
    @PostMapping("/by-restaurant/{restaurantId}")
    public ResponseEntity<?> addDish(
            @PathVariable Long restaurantId,
            @RequestParam String name,
            @RequestParam String description,
            @RequestParam double price,
            @RequestParam(required = false) MultipartFile reel,
            @RequestParam(required = false) MultipartFile image
    ) throws IOException {

        Optional<Restaurant> restaurantOpt = restRepo.findById(restaurantId);
        if (restaurantOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Restaurant not found");
        }

        Dish dish = new Dish();
        dish.setName(name);
        dish.setDescription(description);
        dish.setPrice(price);
        dish.setRestaurant(restaurantOpt.get());

        // Store reel if uploaded
        if (reel != null && !reel.isEmpty()) {
            String reelPath = storageService.store(reel);
            dish.setReelPath(reelPath);
        }
        if (image != null && !image.isEmpty()) {
            String imagePath = storageService.store(image);
            dish.setImagePath(imagePath);
        }


        dishRepo.save(dish);
        return ResponseEntity.ok(dish);
    }
}
