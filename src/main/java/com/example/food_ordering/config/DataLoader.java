package com.example.food_ordering.config;

import com.example.food_ordering.model.Restaurant;
import com.example.food_ordering.repository.RestaurantRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataLoader {

    @Bean
    public CommandLineRunner seed(RestaurantRepository restRepo) {
        return args -> {
            if (restRepo.count() == 0) {
                Restaurant r = new Restaurant();
                r.setName("Demo Resto");
                r.setAddress("Street 1");
                restRepo.save(r);
                System.out.println("Seeded Demo Resto");
            }
        };
    }
}
