package com.elearning.backend.api;

import com.elearning.backend.model.Instructor;
import com.elearning.backend.repo.InstructorRepo;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/instructors")
@CrossOrigin(origins = {"http://localhost:5173","http://localhost:5175"}, allowCredentials = "true")
public class AdminInstructorController {
    private final InstructorRepo instructorRepo;

    public AdminInstructorController(InstructorRepo instructorRepo) {
        this.instructorRepo = instructorRepo;
    }

    @GetMapping
    public List<Instructor> list() {
        return instructorRepo.findAll();
    }

    record CreateReq(@NotBlank String name, String bio, String avatarUrl) {}

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> create(@RequestBody CreateReq req) {
        Instructor ins = new Instructor();
        ins.setName(req.name());
        ins.setBio(req.bio());
        ins.setAvatarUrl(req.avatarUrl());
        instructorRepo.save(ins);
        return ResponseEntity.ok(Map.of("id", ins.getId()));
    }
}

