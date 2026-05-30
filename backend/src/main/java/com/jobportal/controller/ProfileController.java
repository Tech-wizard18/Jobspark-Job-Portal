package com.jobportal.controller;

import com.jobportal.model.EmployerProfile;
import com.jobportal.model.JobSeekerProfile;
import com.jobportal.model.User;
import com.jobportal.service.ProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/seeker/profile")
    public ResponseEntity<JobSeekerProfile> getSeekerProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(profileService.getSeekerProfile(user));
    }

    @PutMapping("/seeker/profile")
    public ResponseEntity<JobSeekerProfile> updateSeekerProfile(@AuthenticationPrincipal User user,
                                                                  @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(profileService.updateSeekerProfile(user, updates));
    }

    @GetMapping("/employer/profile")
    public ResponseEntity<EmployerProfile> getEmployerProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(profileService.getEmployerProfile(user));
    }

    @PutMapping("/employer/profile")
    public ResponseEntity<EmployerProfile> updateEmployerProfile(@AuthenticationPrincipal User user,
                                                                   @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(profileService.updateEmployerProfile(user, updates));
    }
}
