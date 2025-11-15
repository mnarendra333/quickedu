package com.elearning.backend.api;

import com.elearning.backend.model.Course;
import com.elearning.backend.repo.CourseRepo;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = {"http://localhost:5173","http://localhost:5175"}, allowCredentials = "true")
public class CourseController {
    private final CourseRepo courseRepo;
    public CourseController(CourseRepo courseRepo) {
        this.courseRepo = courseRepo;
    }

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public List<Course> list(@RequestParam(value = "category", required = false) String category) {
        List<Course> all = courseRepo.findAll();
        if (category == null) return all;
        return all.stream().filter(c -> c.getCategory() != null && category.equals(c.getCategory().getSlug())).toList();
    }

    @GetMapping(value = "/{slug}", produces = MediaType.APPLICATION_JSON_VALUE)
    public Course get(@PathVariable String slug) {
        return courseRepo.findBySlug(slug).orElseThrow();
    }
}

