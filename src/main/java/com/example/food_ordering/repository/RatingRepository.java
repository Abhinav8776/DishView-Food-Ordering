package com.example.food_ordering.repository;

import com.example.food_ordering.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByRestaurantIdOrderByCreatedAtDesc(Long restaurantId);
    List<Rating> findByDishIdOrderByCreatedAtDesc(Long dishId);
    Double findAverageByRestaurantId(Long restaurantId); // not used directly; will use custom query if needed
}
