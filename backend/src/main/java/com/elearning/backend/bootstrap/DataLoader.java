package com.elearning.backend.bootstrap;

import com.elearning.backend.model.*;
import com.elearning.backend.repo.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Configuration
public class DataLoader {
    @Bean
    CommandLineRunner initData(UserRepo userRepo, InstructorRepo instructorRepo, CourseRepo courseRepo, CategoryRepo categoryRepo, PasswordEncoder passwordEncoder) {
        return args -> {
            // Admin user
            userRepo.findByEmail("admin@demo.com").orElseGet(() -> {
                User u = new User();
                u.setEmail("admin@demo.com");
                u.setFirstName("Site");
                u.setLastName("Admin");
                u.setPasswordHash(passwordEncoder.encode("admin123"));
                u.setRole(User.RoleEnum.Admin);
                return userRepo.save(u);
            });
            // Static test user for login
            userRepo.findByEmail("test2@gmail.com").orElseGet(() -> {
                User u = new User();
                u.setEmail("test2@gmail.com");
                u.setFirstName("test2");
                u.setLastName("");
                u.setPasswordHash(passwordEncoder.encode("test2"));
                u.setRole(User.RoleEnum.Student);
                return userRepo.save(u);
            });

            // Instructors
            if (instructorRepo.count() == 0) {
                for (int i = 1; i <= 4; i++) {
                    Instructor ins = new Instructor();
                    ins.setName("Instructor " + i);
                    ins.setBio("Expert in subject area " + i);
                    ins.setAvatarUrl("/img/team-" + i + ".jpg");
                    instructorRepo.save(ins);
                }
            }
            List<Instructor> instructors = instructorRepo.findAll();

            // Categories
            if (categoryRepo.count() == 0) {
                categoryRepo.saveAll(java.util.List.of(
                    createCategory("web-design", "Web Design"),
                    createCategory("graphic-design", "Graphic Design"),
                    createCategory("video-editing", "Video Editing"),
                    createCategory("online-marketing", "Online Marketing")
                ));
            }
            var catMap = categoryRepo.findAll().stream().collect(java.util.stream.Collectors.toMap(Category::getSlug, c -> c));

            // Courses
            if (courseRepo.count() < 20) {
                for (int i = 1; i <= 20; i++) {
                    Course c = new Course();
                    String slug = ("course-" + i + "-" + UUID.randomUUID()).toLowerCase(Locale.ROOT);
                    c.setSlug(slug);
                    c.setTitle("Course " + i + " for Beginners");
                    c.setSubtitle("Master fundamentals of topic " + i);
                    c.setDescription("Comprehensive curriculum covering topic " + i + " with hands-on examples.");
                    c.setThumbnailUrl("/img/course-" + ((i % 3) + 1) + ".jpg");
                    c.setPrice(new BigDecimal(i % 3 == 0 ? "129.00" : i % 3 == 1 ? "149.00" : "199.00"));
                    c.setRating(5.0);
                    c.setRatingCount(100 + i);
                    c.setDuration("1." + i + " Hrs");
                    c.setStudents(20 + i);
                    String catSlug = i % 4 == 0 ? "online-marketing" : i % 4 == 1 ? "web-design" : i % 4 == 2 ? "graphic-design" : "video-editing";
                    c.setCategory(catMap.get(catSlug));
                    c.setInstructor(instructors.get(i % instructors.size()));
                    courseRepo.save(c);
                }
            }
        };
    }

    private static Category createCategory(String slug, String name) {
        Category c = new Category();
        c.setSlug(slug);
        c.setName(name);
        return c;
    }
}

