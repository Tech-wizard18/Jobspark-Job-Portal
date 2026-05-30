package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "job_seeker_profiles")
@Data
@NoArgsConstructor
public class JobSeekerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String headline;

    @Column(columnDefinition = "TEXT")
    private String summary;

    // Comma-separated skills e.g. "Java,Spring Boot,React,MySQL"
    @Column(columnDefinition = "TEXT")
    private String skills;

    private String location;

    private String resumeUrl;

    private String profilePictureUrl;

    private Integer experienceYears;

    private String currentJobTitle;

    private String education;
}
