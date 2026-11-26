package com.shopease.service;

import com.shopease.model.Purchase;
import com.shopease.repository.*;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@Service
public class Orders {
    private final PurchaseRepository purchases;
    private final ProductRepository products;

    public Orders(PurchaseRepository purchases, ProductRepository products) {
        this.purchases = purchases;
        this.products = products;
    }

    public record Item(String productId, int quantity) {}

    public Purchase place(String email, UUID requestId, Purchase.Address address, List<Item> items) {
        String id = UUID.nameUUIDFromBytes((email + ":" + requestId).getBytes(StandardCharsets.UTF_8)).toString();
        var existing = purchases.findByIdAndCustomerEmail(id, email);
        if (existing.isPresent()) {
            return existing.get();
        }

        var lines = new ArrayList<Purchase.Line>();
        var seen = new HashSet<String>();
        long total = 0;
        for (var item : items) {
            if (!seen.add(item.productId())) {
                throw new ResponseStatusException(BAD_REQUEST, "Each product must appear once.");
            }
            var product = products.findById(item.productId())
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "A selected product is unavailable."));
            total += (long) product.price() * item.quantity();
            lines.add(new Purchase.Line(product.id(), product.name(), product.image(), product.price(), item.quantity()));
        }

        try {
            return purchases.insert(new Purchase(id, email, Instant.now(), "CONFIRMED",
                "Cash on delivery", address, lines, total));
        } catch (DuplicateKeyException error) {
            return get(email, id);
        }
    }

    public List<Purchase> list(String email) {
        return purchases.findByCustomerEmailOrderByPlacedAtDesc(email);
    }

    public Purchase get(String email, String id) {
        return purchases.findByIdAndCustomerEmail(id, email)
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Order not found."));
    }
}

