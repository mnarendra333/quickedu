package com.elearning.backend.repo;

import com.elearning.backend.model.Course;
import com.elearning.backend.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RatingRepo extends JpaRepository<Rating, Long> {
    List<Rating> findByCourseOrderByIdDesc(Course course);
}

