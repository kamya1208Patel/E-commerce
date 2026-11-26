package com.shopease.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("products")
public record Product(@Id String id, String name, String category, int price, int originalPrice,
                      String description, String image, int position) {}

