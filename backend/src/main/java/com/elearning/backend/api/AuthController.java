package com.elearning.backend.api;

import com.elearning.backend.model.User;
import com.elearning.backend.repo.UserRepo;
import com.elearning.backend.security.JwtUtil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173","http://localhost:5175"}, allowCredentials = "true")
public class AuthController {
    record RegisterRequest(@Email String email, @NotBlank String firstName, @NotBlank String lastName, @NotBlank String password) {}
    record LoginRequest(@Email String email, @NotBlank String password) {}

    private final UserRepo userRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepo userRepo, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.userRepo = userRepo;
        this.encoder = encoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (userRepo.findByEmail(req.email()).isPresent()) return ResponseEntity.badRequest().body(Map.of("error","Email already registered"));
        User u = new User();
        u.setEmail(req.email());
        u.setFirstName(req.firstName());
        u.setLastName(req.lastName());
        u.setPasswordHash(encoder.encode(req.password()));
        u.setRole(User.RoleEnum.Student);
        userRepo.save(u);
        String token = jwtUtil.generateToken(u.getEmail(), Map.of("roles", u.getRole().name()));
        return ResponseEntity.ok(Map.of("token", token, "user", Map.of("email", u.getEmail(), "fullName", u.getFullName(), "roles", u.getRole().name())));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        User u = userRepo.findByEmail(req.email()).orElse(null);
        if (u == null || !encoder.matches(req.password(), u.getPasswordHash())) return ResponseEntity.status(401).body(Map.of("error","Invalid credentials"));
        String token = jwtUtil.generateToken(u.getEmail(), Map.of("roles", u.getRole().name()));
        return ResponseEntity.ok(Map.of("token", token, "user", Map.of("email", u.getEmail(), "fullName", u.getFullName(), "roles", u.getRole().name())));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader("Authorization") String auth) {
        String email = jwtUtil.getSubject(auth.replace("Bearer ",""));
        User u = userRepo.findByEmail(email).orElse(null);
        if (u == null) return ResponseEntity.status(401).build();
        Map<String,Object> me = new HashMap<>();
        me.put("email", u.getEmail());
        me.put("fullName", u.getFullName());
        me.put("roles", u.getRole().name());
        return ResponseEntity.ok(me);
    }
}

