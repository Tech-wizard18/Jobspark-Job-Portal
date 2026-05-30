package com.jobportal.controller;

import com.jobportal.dto.JobRequest;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    // Public endpoints
    @GetMapping("/jobs")
    public ResponseEntity<List<Job>> getActiveJobs() {
        return ResponseEntity.ok(jobService.getActiveJobs());
    }

    @GetMapping("/jobs/{id}")
    public ResponseEntity<Job> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    @GetMapping("/jobs/search")
    public ResponseEntity<List<Job>> searchJobs(@RequestParam String keyword) {
        return ResponseEntity.ok(jobService.searchJobs(keyword));
    }

    @GetMapping("/jobs/filter")
    public ResponseEntity<List<Job>> filterJobs(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String jobType,
            @RequestParam(required = false) String industry) {
        return ResponseEntity.ok(jobService.filterJobs(location, jobType, industry));
    }

    // Employer endpoints
    @PostMapping("/employer/jobs")
    public ResponseEntity<Job> createJob(@Valid @RequestBody JobRequest request,
                                          @AuthenticationPrincipal User employer) {
        return ResponseEntity.ok(jobService.createJob(request, employer));
    }

    @PutMapping("/employer/jobs/{id}")
    public ResponseEntity<Job> updateJob(@PathVariable Long id,
                                          @Valid @RequestBody JobRequest request,
                                          @AuthenticationPrincipal User employer) {
        return ResponseEntity.ok(jobService.updateJob(id, request, employer));
    }

    @DeleteMapping("/employer/jobs/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id,
                                           @AuthenticationPrincipal User employer) {
        jobService.deleteJob(id, employer);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/employer/jobs")
    public ResponseEntity<List<Job>> getMyJobs(@AuthenticationPrincipal User employer) {
        return ResponseEntity.ok(jobService.getJobsByEmployer(employer));
    }
}
