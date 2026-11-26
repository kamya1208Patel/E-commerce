package com.shopease.service;

import com.shopease.model.Customer;
import com.shopease.repository.CustomerRepository;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@Service
public class Accounts {
    private final CustomerRepository customers;
    private final BCryptPasswordEncoder passwords;

    public Accounts(CustomerRepository customers, BCryptPasswordEncoder passwords) {
        this.customers = customers;
        this.passwords = passwords;
    }

    public record Profile(String name, String email) {}

    public Profile register(String name, String email, String password) {
        checkPasswordLength(password);
        try {
            return profile(customers.insert(new Customer(normalize(email), name.strip(), passwords.encode(password))));
        } catch (DuplicateKeyException error) {
            throw new ResponseStatusException(CONFLICT, "This email is already registered.");
        }
    }

    public Profile login(String email, String password) {
        checkPasswordLength(password);
        return customers.findById(normalize(email))
            .filter(user -> passwords.matches(password, user.passwordHash()))
            .map(this::profile)
            .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Email or password is incorrect."));
    }

    public Profile current(String email) {
        return customers.findById(email).map(this::profile)
            .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Please sign in."));
    }

    private Profile profile(Customer customer) {
        return new Profile(customer.name(), customer.email());
    }

    private String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    private void checkPasswordLength(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(BAD_REQUEST, "Password must be at most 72 bytes.");
        }
    }
}

