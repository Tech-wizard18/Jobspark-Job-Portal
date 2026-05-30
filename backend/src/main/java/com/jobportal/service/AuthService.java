package com.jobportal.service;

import com.jobportal.dto.AuthRequest;
import com.jobportal.dto.AuthResponse;
import com.jobportal.dto.RegisterRequest;
import com.jobportal.model.EmployerProfile;
import com.jobportal.model.JobSeekerProfile;
import com.jobportal.model.User;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.JobSeekerProfileRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final JobSeekerProfileRepository seekerProfileRepo;
    private final EmployerProfileRepository employerProfileRepo;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil, JobSeekerProfileRepository seekerProfileRepo,
                       EmployerProfileRepository employerProfileRepo) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.seekerProfileRepo = seekerProfileRepo;
        this.employerProfileRepo = employerProfileRepo;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());

        User.Role role = User.Role.valueOf(request.getRole().toUpperCase());
        user.setRole(role);
        userRepository.save(user);

        // Create empty profile based on role
        if (role == User.Role.JOB_SEEKER) {
            JobSeekerProfile profile = new JobSeekerProfile();
            profile.setUser(user);
            seekerProfileRepo.save(profile);
        } else if (role == User.Role.EMPLOYER) {
            EmployerProfile profile = new EmployerProfile();
            profile.setUser(user);
            profile.setCompanyName(request.getName());
            employerProfileRepo.save(profile);
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name(), user.getId(), user.getName(), user.getEmail());
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        if (!user.isActive()) {
            throw new RuntimeException("Account is deactivated");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name(), user.getId(), user.getName(), user.getEmail());
    }
}
