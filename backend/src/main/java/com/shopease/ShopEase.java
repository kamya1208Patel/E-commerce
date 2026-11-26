package com.shopease;

import com.shopease.model.Product;
import com.shopease.repository.ProductRepository;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.List;

@SpringBootApplication
public class ShopEase {
    public static void main(String[] args) {
        SpringApplication.run(ShopEase.class, args);
    }

    @Bean
    BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    ApplicationRunner seedCatalog(ProductRepository products) {
        return args -> {
            var defaults = List.of(
                new Product("wireless-headphones", "Wireless Headphones", "Electronics", 2499, 2999,
                    "Over-ear wireless headphones with rich sound, soft cushioned ear cups, and all-day comfort.", "headphones", 1),
                new Product("casual-sneakers", "Casual Sneakers", "Footwear", 1899, 2199,
                    "Clean white sneakers with forest-green accents and a cushioned sole for everyday wear.", "sneakers", 2),
                new Product("everyday-backpack", "Everyday Backpack", "Accessories", 1399, 0,
                    "An olive canvas backpack with adjustable straps, a roomy main compartment, and easy-access pockets.", "backpack", 3)
            );
            for (var product : defaults) {
                if (!products.existsById(product.id())) {
                    try {
                        products.insert(product);
                    } catch (DuplicateKeyException ignored) {
                        // Another instance already seeded this product.
                    }
                }
            }
        };
    }
}

