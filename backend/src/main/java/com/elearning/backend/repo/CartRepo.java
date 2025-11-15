package com.elearning.backend.repo;

import com.elearning.backend.model.Cart;
import com.elearning.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepo extends JpaRepository<Cart, Long> {
    Optional<Cart> findByUser(User user);
}

