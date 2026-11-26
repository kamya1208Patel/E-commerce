package com.shopease.model;

import java.time.Instant;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("orders")
public record Purchase(@Id String id, String customerEmail, Instant placedAt, String status,
                       String paymentMethod, Address address, List<Line> items, long total) {
    public record Address(String name, String street, String city, String state, String postalCode, String phone) {}
    public record Line(String productId, String name, String image, int unitPrice, int quantity) {}
}

