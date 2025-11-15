package com.elearning.backend.api;

import com.elearning.backend.model.Course;
import com.elearning.backend.model.Rating;
import com.elearning.backend.model.User;
import com.elearning.backend.repo.CourseRepo;
import com.elearning.backend.repo.RatingRepo;
import com.elearning.backend.repo.UserRepo;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses/{slug}/ratings")
@CrossOrigin(origins = {"http://localhost:5173","http://localhost:5175"}, allowCredentials = "true")
public class RatingController {
    private final CourseRepo courseRepo;
    private final RatingRepo ratingRepo;
    private final UserRepo userRepo;

    public RatingController(CourseRepo courseRepo, RatingRepo ratingRepo, UserRepo userRepo) {
        this.courseRepo = courseRepo;
        this.ratingRepo = ratingRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Rating> list(@PathVariable String slug) {
        Course c = courseRepo.findBySlug(slug).orElseThrow();
        return ratingRepo.findByCourseOrderByIdDesc(c);
    }

    record CreateReq(@Min(1) @Max(5) int stars, @NotBlank String comment) {}

    @PostMapping
    public ResponseEntity<?> create(Authentication auth, @PathVariable String slug, @RequestBody CreateReq req) {
        User u = userRepo.findByEmail((String) auth.getPrincipal()).orElseThrow();
        Course c = courseRepo.findBySlug(slug).orElseThrow();
        Rating r = new Rating();
        r.setCourse(c);
        r.setUser(u);
        r.setStars(req.stars());
        r.setComment(req.comment());
        ratingRepo.save(r);
        // naive update of course rating
        var all = ratingRepo.findByCourseOrderByIdDesc(c);
        double avg = all.stream().mapToInt(Rating::getStars).average().orElse(0);
        c.setRating(avg);
        c.setRatingCount(all.size());
        courseRepo.save(c);
        return ResponseEntity.ok(Map.of("ok", true));
    }
}

