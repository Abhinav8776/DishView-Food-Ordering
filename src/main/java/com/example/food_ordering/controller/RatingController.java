package com.example.food_ordering.controller;

import com.example.food_ordering.model.Rating;
import com.example.food_ordering.repository.RatingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.DoubleSummaryStatistics;
import java.util.List;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    private final RatingRepository ratingRepository;

    public RatingController(RatingRepository ratingRepository) {
        this.ratingRepository = ratingRepository;
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Rating r) {
        if (r.getStars() < 1 || r.getStars() > 5) return ResponseEntity.badRequest().body("stars must be 1..5");
        Rating saved = ratingRepository.save(r);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<?> forRestaurant(@PathVariable Long restaurantId) {
        List<Rating> list = ratingRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurantId);
        double avg = list.stream().mapToInt(Rating::getStars).average().orElse(0.0);
        return ResponseEntity.ok(new RestaurantRatingSummary(avg, list.size(), list));
    }

    @GetMapping("/dish/{dishId}")
    public ResponseEntity<?> forDish(@PathVariable Long dishId) {
        List<Rating> list = ratingRepository.findByDishIdOrderByCreatedAtDesc(dishId);
        double avg = list.stream().mapToInt(Rating::getStars).average().orElse(0.0);
        return ResponseEntity.ok(new RestaurantRatingSummary(avg, list.size(), list));
    }

    // small DTO for response
    public static class RestaurantRatingSummary {
        public double average;
        public int count;
        public List<Rating> items;
        public RestaurantRatingSummary(double average, int count, List<Rating> items) {
            this.average = average; this.count = count; this.items = items;
        }
    }
}

