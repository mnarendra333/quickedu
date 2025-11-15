package com.elearning.backend.api;

import com.elearning.backend.model.Cart;
import com.elearning.backend.model.CartItem;
import com.elearning.backend.model.Course;
import com.elearning.backend.model.User;
import com.elearning.backend.repo.CartItemRepo;
import com.elearning.backend.repo.CartRepo;
import com.elearning.backend.repo.CourseRepo;
import com.elearning.backend.repo.UserRepo;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(
    origins = {
        "http://localhost:5173","http://localhost:5174","http://localhost:5175","http://localhost:5176",
        "http://127.0.0.1:5173","http://127.0.0.1:5174","http://127.0.0.1:5175","http://127.0.0.1:5176"
    },
    allowCredentials = "true"
)
public class CartController {
    record CartItemDto(Long id, String slug, String title, String thumbnailUrl, java.math.BigDecimal price) {}
    record CartDto(Long id, java.util.List<CartItemDto> items) {}
    private final CartRepo cartRepo;
    private final CartItemRepo cartItemRepo;
    private final UserRepo userRepo;
    private final CourseRepo courseRepo;

    public CartController(CartRepo cartRepo, CartItemRepo cartItemRepo, UserRepo userRepo, CourseRepo courseRepo) {
        this.cartRepo = cartRepo;
        this.cartItemRepo = cartItemRepo;
        this.userRepo = userRepo;
        this.courseRepo = courseRepo;
    }

    private Cart getOrCreateCart(User user) {
        return cartRepo.findByUser(user).orElseGet(() -> {
            Cart c = new Cart();
            c.setUser(user);
            return cartRepo.save(c);
        });
    }

    @GetMapping
    public ResponseEntity<?> getCart(Authentication auth) {
        User user = userRepo.findByEmail((String) auth.getPrincipal()).orElseThrow();
        Cart cart = getOrCreateCart(user);
        var items = cart.getItems().stream().map(ci -> new CartItemDto(
                ci.getId(),
                ci.getCourse().getSlug(),
                ci.getCourse().getTitle(),
                ci.getCourse().getThumbnailUrl(),
                ci.getCourse().getPrice()
        )).toList();
        return ResponseEntity.ok(new CartDto(cart.getId(), items));
    }

    @PostMapping("/add")
    public ResponseEntity<?> add(Authentication auth, @RequestBody Map<String, String> body) {
        User user = userRepo.findByEmail((String) auth.getPrincipal()).orElseThrow();
        Cart cart = getOrCreateCart(user);
        String slug = body.get("slug");
        Course course = courseRepo.findBySlug(slug).orElseThrow();
        CartItem item = new CartItem();
        item.setCart(cart);
        item.setCourse(course);
        cartItemRepo.save(item);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @DeleteMapping("/item/{id}")
    public ResponseEntity<?> remove(Authentication auth, @PathVariable Long id) {
        // Ownership can be validated by join, simplified here
        cartItemRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("ok", true));
    }
}

