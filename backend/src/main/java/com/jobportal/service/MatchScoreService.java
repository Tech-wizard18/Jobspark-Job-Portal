package com.jobportal.service;

import org.springframework.stereotype.Service;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Unique Feature: AI-powered Job Match Score
 * Calculates how well a job seeker's skills match a job's required skills.
 * Returns a score from 0 to 100.
 */
@Service
public class MatchScoreService {

    public int calculateMatchScore(String seekerSkills, String jobRequiredSkills) {
        if (seekerSkills == null || seekerSkills.isBlank() ||
            jobRequiredSkills == null || jobRequiredSkills.isBlank()) {
            return 0;
        }

        Set<String> seekerSet = parseSkills(seekerSkills);
        Set<String> jobSet = parseSkills(jobRequiredSkills);

        if (jobSet.isEmpty()) return 0;

        long matched = seekerSet.stream()
                .filter(skill -> jobSet.stream()
                        .anyMatch(js -> js.contains(skill) || skill.contains(js)))
                .count();

        return (int) Math.round((double) matched / jobSet.size() * 100);
    }

    private Set<String> parseSkills(String skills) {
        return Arrays.stream(skills.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toSet());
    }
}
