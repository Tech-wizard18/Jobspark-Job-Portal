package com.jobportal.service;

import com.jobportal.dto.ApplicationRequest;
import com.jobportal.model.*;
import com.jobportal.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final JobSeekerProfileRepository seekerProfileRepo;
    private final MatchScoreService matchScoreService;

    public ApplicationService(ApplicationRepository applicationRepository,
                               JobRepository jobRepository,
                               JobSeekerProfileRepository seekerProfileRepo,
                               MatchScoreService matchScoreService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.seekerProfileRepo = seekerProfileRepo;
        this.matchScoreService = matchScoreService;
    }

    public Application applyToJob(ApplicationRequest request, User applicant) {
        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (applicationRepository.existsByJobAndApplicant(job, applicant)) {
            throw new RuntimeException("Already applied to this job");
        }

        if (job.getStatus() != Job.JobStatus.ACTIVE) {
            throw new RuntimeException("Job is not accepting applications");
        }

        Application application = new Application();
        application.setJob(job);
        application.setApplicant(applicant);
        application.setCoverLetter(request.getCoverLetter());

        // Use profile resume if no override provided
        String resumeUrl = request.getResumeUrl();
        if (resumeUrl == null || resumeUrl.isBlank()) {
            seekerProfileRepo.findByUser(applicant)
                    .ifPresent(p -> application.setResumeUrl(p.getResumeUrl()));
        } else {
            application.setResumeUrl(resumeUrl);
        }

        // Calculate match score (unique feature)
        seekerProfileRepo.findByUser(applicant).ifPresent(profile -> {
            int score = matchScoreService.calculateMatchScore(
                    profile.getSkills(), job.getRequiredSkills());
            application.setMatchScore(score);
        });

        return applicationRepository.save(application);
    }

    public List<Application> getMyApplications(User applicant) {
        return applicationRepository.findByApplicant(applicant);
    }

    public List<Application> getApplicationsForJob(Long jobId, User employer) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getEmployer().getId().equals(employer.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        return applicationRepository.findByJob(job);
    }

    public Application updateApplicationStatus(Long applicationId, String status, String note, User employer) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (!application.getJob().getEmployer().getId().equals(employer.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        application.setStatus(Application.ApplicationStatus.valueOf(status.toUpperCase()));
        application.setEmployerNote(note);
        application.setUpdatedAt(LocalDateTime.now());
        return applicationRepository.save(application);
    }

    public int getMatchScoreForJob(Long jobId, User applicant) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        return seekerProfileRepo.findByUser(applicant)
                .map(profile -> matchScoreService.calculateMatchScore(
                        profile.getSkills(), job.getRequiredSkills()))
                .orElse(0);
    }
}
