package com.elearning.backend.api;

import com.elearning.backend.model.Cart;
import com.elearning.backend.model.Invoice;
import com.elearning.backend.model.InvoiceItem;
import com.elearning.backend.model.User;
import com.elearning.backend.repo.CartRepo;
import com.elearning.backend.repo.InvoiceRepo;
import com.elearning.backend.repo.UserRepo;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import jakarta.validation.constraints.NotNull;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/checkout")
@CrossOrigin(
        origins = {
                "http://localhost:5173","http://localhost:5174","http://localhost:5175","http://localhost:5176",
                "http://127.0.0.1:5173","http://127.0.0.1:5174","http://127.0.0.1:5175","http://127.0.0.1:5176"
        },
        allowCredentials = "true"
)
public class CheckoutController {
    private final CartRepo cartRepo;
    private final UserRepo userRepo;
    private final String stripeSecret;
    private final String razorKeyId;
    private final String razorKeySecret;

    private final InvoiceRepo invoiceRepo;
    private final com.elearning.backend.security.JwtUtil jwtUtil;

    public CheckoutController(CartRepo cartRepo, UserRepo userRepo, InvoiceRepo invoiceRepo, com.elearning.backend.security.JwtUtil jwtUtil,
                              @Value("${app.stripe.secretKey:}") String stripeSecret,
                              @Value("${app.razorpay.keyId}") String razorKeyId,
                              @Value("${app.razorpay.keySecret}") String razorKeySecret) {
        this.cartRepo = cartRepo;
        this.userRepo = userRepo;
        this.invoiceRepo = invoiceRepo;
        this.jwtUtil = jwtUtil;
        this.stripeSecret = stripeSecret;
        this.razorKeyId = razorKeyId;
        this.razorKeySecret = razorKeySecret;
        if (stripeSecret != null && !stripeSecret.isBlank()) {
            Stripe.apiKey = stripeSecret;
        }
    }

    record CheckoutRequest(@NotNull Long amountCents, String currency) {}

    @PostMapping
    public ResponseEntity<?> createCheckout(Authentication auth, @RequestBody(required = false) CheckoutRequest req) throws StripeException {
        User user = userRepo.findByEmail((String) auth.getPrincipal()).orElseThrow();
        Cart cart = cartRepo.findByUser(user).orElseThrow();
        long amount = req != null && req.amountCents() != null ? req.amountCents() : estimateCart(cart);
        String currency = (req != null && req.currency() != null) ? req.currency() : "usd";
        if (stripeSecret == null || stripeSecret.isBlank()) {
            return ResponseEntity.ok(Map.of("mock", true, "clientSecret", "pi_mock_secret", "amount", amount, "currency", currency));
        }
        Map<String, Object> params = new HashMap<>();
        params.put("amount", amount);
        params.put("currency", currency);
        params.put("automatic_payment_methods", Map.of("enabled", true));
        PaymentIntent intent = PaymentIntent.create(params);
        return ResponseEntity.ok(Map.of("clientSecret", intent.getClientSecret(), "amount", amount, "currency", currency));
    }

    private long estimateCart(Cart cart) {
        // For demo: sum distinct course prices (quantity ignored)
        BigDecimal sum = cart.getItems().stream().map(i -> i.getCourse().getPrice()).reduce(BigDecimal.ZERO, BigDecimal::add);
        return sum.movePointRight(2).longValue(); // dollars to cents
    }

    // Razorpay order creation
    @PostMapping("/razorpay")
    public ResponseEntity<?> createRazorpayOrder(Authentication auth, @RequestBody(required = false) CheckoutRequest req) throws Exception {
        long amountPaise = (req != null && req.amountCents() != null) ? req.amountCents() : 0;
        if (amountPaise <= 0 && auth != null) {
            User u = userRepo.findByEmail((String) auth.getPrincipal()).orElse(null);
            if (u != null) {
                Cart cart = cartRepo.findByUser(u).orElse(null);
                if (cart != null) amountPaise = estimateCart(cart);
            }
        }
        if (amountPaise <= 0) amountPaise = 100; // min amount
        RazorpayClient client = new RazorpayClient(razorKeyId, razorKeySecret);
        JSONObject options = new JSONObject();
        options.put("amount", amountPaise); // paise
        options.put("currency", (req != null && req.currency() != null) ? req.currency() : "INR");
        options.put("receipt", "rcpt_" + System.currentTimeMillis());
        Order order = client.orders.create(options);
        Map<String, Object> res = new HashMap<>();
        res.put("orderId", order.get("id"));
        res.put("amount", order.get("amount"));
        res.put("currency", order.get("currency"));
        res.put("keyId", razorKeyId);
        return ResponseEntity.ok(res);
    }

    record RazorpayConfirm(String orderId, String paymentId) {}

    @PostMapping("/razorpay/confirm")
    public ResponseEntity<?> confirmRazorpay(Authentication auth, @RequestBody RazorpayConfirm body, HttpServletRequest request) {
        User user = null;
        if (auth != null && auth.getPrincipal() instanceof String principal && !"anonymousUser".equals(principal)) {
            user = userRepo.findByEmail(principal).orElse(null);
        }
        if (user == null) {
            // Fallback: parse Bearer token directly (in case security context is anonymous due to permitAll)
            String hdr = request.getHeader(org.springframework.http.HttpHeaders.AUTHORIZATION);
            if (hdr != null && hdr.startsWith("Bearer ")) {
                try {
                    String email = jwtUtil.getSubject(hdr.substring(7));
                    user = userRepo.findByEmail(email).orElse(null);
                } catch (Exception ignored) {}
            }
        }
        if (user == null) return ResponseEntity.status(401).build();
        Cart cart = cartRepo.findByUser(user).orElse(null);
        if (cart == null || cart.getItems().isEmpty()) return ResponseEntity.badRequest().body(Map.of("error","Cart empty"));
        // Build invoice
        Invoice invoice = new Invoice();
        invoice.setUser(user);
        invoice.setGateway("RAZORPAY");
        invoice.setOrderId(body.orderId());
        invoice.setPaymentId(body.paymentId());
        java.math.BigDecimal total = java.math.BigDecimal.ZERO;
        for (var it : cart.getItems()) {
            InvoiceItem item = new InvoiceItem();
            item.setInvoice(invoice);
            item.setCourseTitle(it.getCourse().getTitle());
            item.setCourseSlug(it.getCourse().getSlug());
            item.setPrice(it.getCourse().getPrice());
            invoice.getItems().add(item);
            total = total.add(it.getCourse().getPrice());
        }
        invoice.setCurrency("INR");
        invoice.setTotalAmount(total);
        invoiceRepo.save(invoice);
        // Clear cart
        cart.getItems().clear();
        cartRepo.save(cart);
        return ResponseEntity.ok(Map.of("invoiceId", invoice.getId()));
    }
}

