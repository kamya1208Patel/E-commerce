package com.shopease.repository;

import com.shopease.model.Purchase;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PurchaseRepository extends MongoRepository<Purchase, String> {
    List<Purchase> findByCustomerEmailOrderByPlacedAtDesc(String customerEmail);
    Optional<Purchase> findByIdAndCustomerEmail(String id, String customerEmail);
}

