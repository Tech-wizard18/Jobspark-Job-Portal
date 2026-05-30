package com.jobportal.controller;

import com.jobportal.dto.ApplicationRequest;
import com.jobportal.model.Application;
import com.jobportal.model.User;
import com.jobportal.service.ApplicationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // Job Seeker: apply to a job
    @PostMapping("/seeker/applications")
    public ResponseEntity<Application> apply(@RequestBody ApplicationRequest request,
                                              @AuthenticationPrincipal User applicant) {
        return ResponseEntity.ok(applicationService.applyToJob(request, applicant));
    }

    // Job Seeker: view my applications
    @GetMapping("/seeker/applications")
    public ResponseEntity<List<Application>> myApplications(@AuthenticationPrincipal User applicant) {
        return ResponseEntity.ok(applicationService.getMyApplications(applicant));
    }

    // Job Seeker: get match score for a job before applying
    @GetMapping("/seeker/match-score/{jobId}")
    public ResponseEntity<Map<String, Integer>> getMatchScore(@PathVariable Long jobId,
                                                               @AuthenticationPrincipal User applicant) {
        int score = applicationService.getMatchScoreForJob(jobId, applicant);
        return ResponseEntity.ok(Map.of("matchScore", score));
    }

    // Employer: view applications for a job
    @GetMapping("/employer/jobs/{jobId}/applications")
    public ResponseEntity<List<Application>> getApplicationsForJob(@PathVariable Long jobId,
                                                                     @AuthenticationPrincipal User employer) {
        return ResponseEntity.ok(applicationService.getApplicationsForJob(jobId, employer));
    }

    // Employer: update application status
    @PutMapping("/employer/applications/{id}/status")
    public ResponseEntity<Application> updateStatus(@PathVariable Long id,
                                                     @RequestBody Map<String, String> body,
                                                     @AuthenticationPrincipal User employer) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(
                id, body.get("status"), body.get("note"), employer));
    }
}
