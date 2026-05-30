package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "jobs")
@Data
@NoArgsConstructor
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employer_id", nullable = false)
    private User employer;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String requirements;

    // Comma-separated required skills e.g. "Java,Spring Boot,MySQL"
    @Column(columnDefinition = "TEXT")
    private String requiredSkills;

    private String location;

    private String jobType; // FULL_TIME, PART_TIME, CONTRACT, REMOTE

    private String salaryRange;

    private String experienceLevel; // ENTRY, MID, SENIOR

    private String industry;

    @Enumerated(EnumType.STRING)
    private JobStatus status = JobStatus.ACTIVE;

    @Column(updatable = false)
    private LocalDateTime postedAt = LocalDateTime.now();

    private LocalDateTime deadline;

    public enum JobStatus {
        ACTIVE, CLOSED, DRAFT
    }
}
