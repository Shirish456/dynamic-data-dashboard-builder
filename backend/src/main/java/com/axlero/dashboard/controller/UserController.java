
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.User;
import com.axlero.dashboard.service.UserService;
import com.axlero.dashboard.repository.UserRepository;
import com.axlero.dashboard.exception.ResourceNotFoundException;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/users")
public class UserController {

        private final UserService userService;
        private final UserRepository userRepository;

        public UserController(
                        UserService userService,
                        UserRepository userRepository) {
                this.userService = userService;
                this.userRepository = userRepository;
        }

        public record RegisterRequest(
                        @NotBlank @Size(max = 100) String name,
                        @NotBlank @Email @Size(max = 150) String email,
                        @NotBlank @Size(min = 8, max = 72) String password) {
        }

        public record UserResponse(
                        Long id,
                        String name,
                        String email) {
        }

        @GetMapping("/me")
        public ResponseEntity<UserResponse> getCurrentUser(
                        Authentication authentication) {

                User user = userRepository.findByEmail(authentication.getName())
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

                UserResponse response = new UserResponse(
                                user.getId(),
                                user.getName(),
                                user.getEmail());

                return ResponseEntity.ok(response);
        }

        @PostMapping
        public ResponseEntity<UserResponse> register(
                        @Valid @RequestBody RegisterRequest request) {

                User user = userService.registerUser(
                                request.name(),
                                request.email(),
                                request.password());

                UserResponse response = new UserResponse(
                                user.getId(),
                                user.getName(),
                                user.getEmail());

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(response);
        }
}
