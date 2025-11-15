package com.elearning.backend.api;

import com.elearning.backend.model.Invoice;
import com.elearning.backend.model.User;
import com.elearning.backend.repo.InvoiceRepo;
import com.elearning.backend.repo.UserRepo;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = {"http://localhost:5173","http://localhost:5174","http://localhost:5175","http://localhost:5176","http://127.0.0.1:5173","http://127.0.0.1:5174","http://127.0.0.1:5175","http://127.0.0.1:5176"}, allowCredentials = "true")
public class InvoiceController {
    private final InvoiceRepo invoiceRepo;
    private final UserRepo userRepo;

    public InvoiceController(InvoiceRepo invoiceRepo, UserRepo userRepo) {
        this.invoiceRepo = invoiceRepo;
        this.userRepo = userRepo;
    }

    @GetMapping("/me")
    public Object myInvoices(Authentication auth) {
        User user = userRepo.findByEmail((String) auth.getPrincipal()).orElseThrow();
        return invoiceRepo.findByUserOrderByCreatedAtDesc(user);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> download(Authentication auth, @PathVariable Long id) {
        User user = userRepo.findByEmail((String) auth.getPrincipal()).orElseThrow();
        Invoice inv = invoiceRepo.findById(id).orElseThrow();
        if (!inv.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        StringBuilder sb = new StringBuilder();
        sb.append("INVOICE\n");
        sb.append("Invoice ID: ").append(inv.getId()).append("\n");
        sb.append("Date: ").append(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss").withZone(ZoneId.systemDefault()).format(inv.getCreatedAt())).append("\n");
        sb.append("Billed To: ").append(user.getFullName()).append(" <").append(user.getEmail()).append(">\n\n");
        sb.append(String.format("%-40s %10s\n", "Course", "Price"));
        sb.append("--------------------------------------------------------------\n");
        for (var it : inv.getItems()) {
            sb.append(String.format("%-40s %10s\n", it.getCourseTitle(), it.getPrice()));
        }
        sb.append("--------------------------------------------------------------\n");
        sb.append(String.format("%-40s %10s %s\n", "Total", inv.getTotalAmount(), inv.getCurrency()));
        sb.append("\nGateway: ").append(inv.getGateway()).append("\n");
        sb.append("Order: ").append(inv.getOrderId()).append("\n");
        sb.append("Payment: ").append(inv.getPaymentId()).append("\n");

        byte[] data = sb.toString().getBytes(StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDisposition(ContentDisposition.attachment().filename("invoice-"+inv.getId()+".txt").build());
        return ResponseEntity.ok().headers(headers).body(data);
    }
}

