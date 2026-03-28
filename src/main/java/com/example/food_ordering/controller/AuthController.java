package com.example.food_ordering.controller;

import com.example.food_ordering.dto.LoginRequest;
import com.example.food_ordering.dto.LoginResponse;
import com.example.food_ordering.model.User;
import com.example.food_ordering.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepo;

    public AuthController(UserRepository userRepo) {
        this.userRepo = userRepo;
    }

    // Simple login: returns user info if credentials match
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (req == null || req.getUsername() == null || req.getPassword() == null) {
            return ResponseEntity.badRequest().body("username and password required");
        }

        Optional<User> uopt = userRepo.findByUsername(req.getUsername());
        if (uopt.isEmpty()) {
            return ResponseEntity.status(401).body("Invalid credentials");
        }

        User u = uopt.get();
        // NOTE: plaintext compare for demo. Replace with hashing (BCrypt) in real app.
        if (!u.getPassword().equals(req.getPassword())) {
            return ResponseEntity.status(401).body("Invalid credentials");
        }

        LoginResponse resp = new LoginResponse(u.getId(), u.getUsername(), u.getRole());
        return ResponseEntity.ok(resp);
    }

    // Convenience: create a user (for quick testing). In production, protect this endpoint.
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody LoginRequest req, @RequestParam(defaultValue = "USER") String role) {
        if (req == null || req.getUsername() == null || req.getPassword() == null) {
            return ResponseEntity.badRequest().body("username and password required");
        }
        if (userRepo.findByUsername(req.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("username exists");
        }
        User u = new User(req.getUsername(), req.getPassword(), role.toUpperCase());
        userRepo.save(u);
        return ResponseEntity.ok(new LoginResponse(u.getId(), u.getUsername(), u.getRole()));
    }
}
