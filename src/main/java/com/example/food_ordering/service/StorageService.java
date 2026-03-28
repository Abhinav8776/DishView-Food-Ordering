package com.example.food_ordering.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class StorageService {

    @Value("${file.upload-dir}")
    private String uploadDir;

    private Path root;

    @PostConstruct
    public void init() throws IOException {
        root = Paths.get(uploadDir);

        // Create upload directory if it does not exist
        if (!Files.exists(root)) {
            Files.createDirectories(root);
        }
    }

    public String store(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) return null;

        String original = file.getOriginalFilename();
        String ext = "";

        // Extract file extension (.mp4, .mov, etc.)
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf('.'));
        }

        String filename = UUID.randomUUID().toString() + ext;
        Path target = root.resolve(filename);

        // Save file physically
        Files.copy(file.getInputStream(), target);

        // Return public URL path
        return "/uploads/" + filename;
    }
}
