package com.jobportal.service;

import com.jobportal.dto.JobRequest;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.JobRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    public Job createJob(JobRequest request, User employer) {
        Job job = new Job();
        mapRequestToJob(request, job);
        job.setEmployer(employer);
        return jobRepository.save(job);
    }

    public Job updateJob(Long jobId, JobRequest request, User employer) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getEmployer().getId().equals(employer.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        mapRequestToJob(request, job);
        return jobRepository.save(job);
    }

    public void deleteJob(Long jobId, User employer) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getEmployer().getId().equals(employer.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        jobRepository.delete(job);
    }

    public List<Job> getActiveJobs() {
        return jobRepository.findByStatus(Job.JobStatus.ACTIVE);
    }

    public List<Job> getJobsByEmployer(User employer) {
        return jobRepository.findByEmployer(employer);
    }

    public Job getJobById(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
    }

    public List<Job> searchJobs(String keyword) {
        return jobRepository.searchByKeyword(keyword);
    }

    public List<Job> filterJobs(String location, String jobType, String industry) {
        return jobRepository.filterJobs(location, jobType, industry);
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    private void mapRequestToJob(JobRequest request, Job job) {
        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setRequirements(request.getRequirements());
        job.setRequiredSkills(request.getRequiredSkills());
        job.setLocation(request.getLocation());
        job.setJobType(request.getJobType());
        job.setSalaryRange(request.getSalaryRange());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setIndustry(request.getIndustry());
        job.setDeadline(request.getDeadline());
        if (request.getStatus() != null) {
            job.setStatus(Job.JobStatus.valueOf(request.getStatus().toUpperCase()));
        }
    }
}
