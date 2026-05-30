package com.jobportal.service;

import com.jobportal.model.EmployerProfile;
import com.jobportal.model.JobSeekerProfile;
import com.jobportal.model.User;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.JobSeekerProfileRepository;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class ProfileService {

    private final JobSeekerProfileRepository seekerRepo;
    private final EmployerProfileRepository employerRepo;

    public ProfileService(JobSeekerProfileRepository seekerRepo,
                          EmployerProfileRepository employerRepo) {
        this.seekerRepo = seekerRepo;
        this.employerRepo = employerRepo;
    }

    public JobSeekerProfile getSeekerProfile(User user) {
        return seekerRepo.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Profile not found"));
    }

    public JobSeekerProfile updateSeekerProfile(User user, Map<String, Object> updates) {
        JobSeekerProfile profile = seekerRepo.findByUser(user)
                .orElseGet(() -> {
                    JobSeekerProfile p = new JobSeekerProfile();
                    p.setUser(user);
                    return p;
                });

        if (updates.containsKey("headline")) profile.setHeadline((String) updates.get("headline"));
        if (updates.containsKey("summary")) profile.setSummary((String) updates.get("summary"));
        if (updates.containsKey("skills")) profile.setSkills((String) updates.get("skills"));
        if (updates.containsKey("location")) profile.setLocation((String) updates.get("location"));
        if (updates.containsKey("resumeUrl")) profile.setResumeUrl((String) updates.get("resumeUrl"));
        if (updates.containsKey("profilePictureUrl")) profile.setProfilePictureUrl((String) updates.get("profilePictureUrl"));
        if (updates.containsKey("experienceYears")) profile.setExperienceYears((Integer) updates.get("experienceYears"));
        if (updates.containsKey("currentJobTitle")) profile.setCurrentJobTitle((String) updates.get("currentJobTitle"));
        if (updates.containsKey("education")) profile.setEducation((String) updates.get("education"));

        return seekerRepo.save(profile);
    }

    public EmployerProfile getEmployerProfile(User user) {
        return employerRepo.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Profile not found"));
    }

    public EmployerProfile updateEmployerProfile(User user, Map<String, Object> updates) {
        EmployerProfile profile = employerRepo.findByUser(user)
                .orElseGet(() -> {
                    EmployerProfile p = new EmployerProfile();
                    p.setUser(user);
                    return p;
                });

        if (updates.containsKey("companyName")) profile.setCompanyName((String) updates.get("companyName"));
        if (updates.containsKey("companyDescription")) profile.setCompanyDescription((String) updates.get("companyDescription"));
        if (updates.containsKey("industry")) profile.setIndustry((String) updates.get("industry"));
        if (updates.containsKey("website")) profile.setWebsite((String) updates.get("website"));
        if (updates.containsKey("location")) profile.setLocation((String) updates.get("location"));
        if (updates.containsKey("logoUrl")) profile.setLogoUrl((String) updates.get("logoUrl"));
        if (updates.containsKey("companySize")) profile.setCompanySize((String) updates.get("companySize"));

        return employerRepo.save(profile);
    }
}
