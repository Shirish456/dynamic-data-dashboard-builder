
package com.axlero.dashboard.service;

import com.axlero.dashboard.entity.User;
import com.axlero.dashboard.repository.UserRepository;
import com.axlero.dashboard.exception.ResourceNotFoundException;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerUser(
            String name,
            String email,
            String rawPassword) {

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email is already registered");
        }

        User user = new User();

        user.setName(name.trim());
        user.setEmail(email.trim());
        user.setPasswordHash(
                passwordEncoder.encode(rawPassword));

        return userRepository.save(user);
    }

    public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional
    public User updateProfile(
            String currentEmail,
            String newName,
            String newEmail) {

        User user = getCurrentUser(currentEmail);

        String normalizedName = newName.trim();
        String normalizedEmail = newEmail.trim();

        if (!user.getEmail().equalsIgnoreCase(normalizedEmail)
                && userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "Email is already registered");
        }

        user.setName(normalizedName);
        user.setEmail(normalizedEmail);

        return userRepository.save(user);
    }

    @Transactional
    public void changePassword(
            String email,
            String currentPassword,
            String newPassword,
            String confirmPassword) {

        User user = getCurrentUser(email);

        // Verify current password
        if (!passwordEncoder.matches(
                currentPassword,
                user.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect");
        }

        // Verify confirmation
        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException(
                    "New password and confirmation do not match");
        }

        // Prevent reusing the current password
        if (passwordEncoder.matches(
                newPassword,
                user.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "New password must be different from current password");
        }

        // Save new BCrypt password hash
        user.setPasswordHash(
                passwordEncoder.encode(newPassword));

        userRepository.save(user);
    }

}
