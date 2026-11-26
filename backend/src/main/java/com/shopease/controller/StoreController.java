package com.shopease.controller;

import com.shopease.model.*;
import com.shopease.repository.ProductRepository;
import com.shopease.service.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api")
public class StoreController {
    private final ProductRepository products;
    private final Accounts accounts;
    private final Orders orders;

    public StoreController(ProductRepository products, Accounts accounts, Orders orders) {
        this.products = products;
        this.accounts = accounts;
        this.orders = orders;
    }

    @GetMapping("/products")
    List<Product> products() {
        return products.findAllByOrderByPositionAsc();
    }

    @GetMapping("/products/{id}")
    Product product(@PathVariable String id) {
        return products.findById(id)
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Product not found."));
    }

    public record Registration(@NotBlank @Size(max = 80) String name,
                               @NotBlank @Email @Size(max = 254) String email,
                               @NotBlank @Size(min = 8, max = 72) String password) {}

    public record Login(@NotBlank @Email @Size(max = 254) String email,
                        @NotBlank @Size(max = 72) String password) {}

    @PostMapping(path = "/auth/register", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(CREATED)
    Accounts.Profile register(@Valid @RequestBody Registration form, HttpServletRequest request) {
        return startSession(request, accounts.register(form.name(), form.email(), form.password()));
    }

    @PostMapping(path = "/auth/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    Accounts.Profile login(@Valid @RequestBody Login form, HttpServletRequest request) {
        return startSession(request, accounts.login(form.email(), form.password()));
    }

    @GetMapping("/auth/me")
    Accounts.Profile me(HttpServletRequest request) {
        return accounts.current(email(request));
    }

    @PostMapping(path = "/auth/logout", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<Void> logout(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    public record Shipping(@NotBlank @Size(max = 80) String name,
                           @NotBlank @Size(max = 200) String street,
                           @NotBlank @Size(max = 80) String city,
                           @NotBlank @Size(max = 80) String state,
                           @NotBlank @Pattern(regexp = "[1-9][0-9]{5}") String postalCode,
                           @NotBlank @Pattern(regexp = "(?:[+]91[ ]?)?[6-9][0-9]{9}") String phone) {
        Purchase.Address address() {
            return new Purchase.Address(name.strip(), street.strip(), city.strip(), state.strip(), postalCode, phone);
        }
    }

    public record CartItem(@NotBlank @Size(max = 100) String productId,
                           @Min(1) @Max(99) int quantity) {}

    public record Checkout(@NotNull UUID requestId, @NotNull @Valid Shipping address,
                           @NotEmpty @Size(max = 100) List<@NotNull @Valid CartItem> items) {}

    @PostMapping(path = "/orders", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(CREATED)
    Purchase place(@Valid @RequestBody Checkout checkout, HttpServletRequest request) {
        var items = checkout.items().stream().map(item -> new Orders.Item(item.productId(), item.quantity())).toList();
        return orders.place(email(request), checkout.requestId(), checkout.address().address(), items);
    }

    @GetMapping("/orders")
    List<Purchase> orders(HttpServletRequest request) {
        return orders.list(email(request));
    }

    @GetMapping("/orders/{id}")
    Purchase order(@PathVariable String id, HttpServletRequest request) {
        return orders.get(email(request), id);
    }

    private String email(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null && session.getAttribute("customer") instanceof String email) {
            return email;
        }
        throw new ResponseStatusException(UNAUTHORIZED, "Please sign in.");
    }

    private Accounts.Profile startSession(HttpServletRequest request, Accounts.Profile profile) {
        request.getSession();
        request.changeSessionId();
        request.getSession().setAttribute("customer", profile.email());
        return profile;
    }
}

