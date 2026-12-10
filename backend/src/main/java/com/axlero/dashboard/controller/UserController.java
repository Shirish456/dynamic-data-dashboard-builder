
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.User;
import com.axlero.dashboard.service.UserService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

        private final UserService userService;

        public UserController(UserService userService) {
                this.userService = userService;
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
        public ResponseEntity<Map<String, String>> getCurrentUser(
                        Authentication authentication) {

                return ResponseEntity.ok(
                                Map.of("email", authentication.getName()));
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
