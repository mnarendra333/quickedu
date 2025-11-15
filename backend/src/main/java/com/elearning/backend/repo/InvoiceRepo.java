package com.elearning.backend.repo;

import com.elearning.backend.model.Invoice;
import com.elearning.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InvoiceRepo extends JpaRepository<Invoice, Long> {
    List<Invoice> findByUserOrderByCreatedAtDesc(User user);
}

