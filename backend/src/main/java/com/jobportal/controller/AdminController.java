package com.jobportal.controller;

import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.UserRepository;
import com.jobportal.service.JobService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final JobService jobService;

    public AdminController(UserRepository userRepository, JobService jobService) {
        this.userRepository = userRepository;
        this.jobService = jobService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/users/employers")
    public ResponseEntity<List<User>> getEmployers() {
        return ResponseEntity.ok(userRepository.findByRole(User.Role.EMPLOYER));
    }

    @GetMapping("/users/seekers")
    public ResponseEntity<List<User>> getSeekers() {
        return ResponseEntity.ok(userRepository.findByRole(User.Role.JOB_SEEKER));
    }

    @PutMapping("/users/{id}/toggle-active")
    public ResponseEntity<User> toggleUserActive(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setActive(!user.isActive());
        return ResponseEntity.ok(userRepository.save(user));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<Job>> getAllJobs() {
        return ResponseEntity.ok(jobService.getAllJobs());
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<Map<String, String>> deleteJob(@PathVariable Long id) {
        Job job = jobService.getJobById(id);
        jobService.deleteJob(id, job.getEmployer());
        return ResponseEntity.ok(Map.of("message", "Job deleted"));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        long totalUsers = userRepository.count();
        long employers = userRepository.findByRole(User.Role.EMPLOYER).size();
        long seekers = userRepository.findByRole(User.Role.JOB_SEEKER).size();
        long totalJobs = jobService.getAllJobs().size();
        long activeJobs = jobService.getActiveJobs().size();

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "employers", employers,
                "seekers", seekers,
                "totalJobs", totalJobs,
                "activeJobs", activeJobs
        ));
    }
}
