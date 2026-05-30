package com.jobportal.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class JobRequest {
    @NotBlank
    private String title;

    @NotBlank
    private String description;

    @NotBlank
    private String requirements;

    private String requiredSkills;
    private String location;
    private String jobType;
    private String salaryRange;
    private String experienceLevel;
    private String industry;
    private LocalDateTime deadline;
    private String status;
}
