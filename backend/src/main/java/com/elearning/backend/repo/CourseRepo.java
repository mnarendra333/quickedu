package com.elearning.backend.repo;

import com.elearning.backend.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CourseRepo extends JpaRepository<Course, Long> {
    Optional<Course> findBySlug(String slug);
}

