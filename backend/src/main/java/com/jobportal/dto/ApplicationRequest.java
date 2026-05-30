package com.jobportal.dto;

import lombok.Data;

@Data
public class ApplicationRequest {
    private Long jobId;
    private String coverLetter;
    private String resumeUrl; // optional override, else uses profile resume
}
