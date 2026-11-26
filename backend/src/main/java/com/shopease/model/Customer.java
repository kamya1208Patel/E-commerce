package com.shopease.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("users")
public record Customer(@Id String email, String name, String passwordHash) {}

