
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.User;
import com.axlero.dashboard.service.UserService;
import com.axlero.dashboard.security.JwtService;
import com.axlero.dashboard.exception.ResourceNotFoundException;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

        private final UserService userService;
        private final JwtService jwtService;

        public UserController(
                        UserService userService,
                        JwtService jwtService) {
                this.userService = userService;
                this.jwtService = jwtService;
        }

        public record RegisterRequest(
                        @NotBlank @Size(max = 100) String name,
                        @NotBlank @Email @Size(max = 150) String email,
                        @NotBlank @Size(min = 8, max = 72) String password) {
        }

        public record ProfileUpdateRequest(
                        @NotBlank @Size(max = 100) String name,
                        @NotBlank @Email @Size(max = 150) String email) {
        }

        public record UserResponse(
                        Long id,
                        String name,
                        String email) {
        }

        public record ProfileUpdateResponse(
                        UserResponse user,
                        String token,
                        String tokenType) {
        }

        @GetMapping("/me")
        public ResponseEntity<UserResponse> getCurrentUser(
                        Authentication authentication) {

                User user = userService.getCurrentUser(
                                authentication.getName());

                return ResponseEntity.ok(
                                new UserResponse(
                                                user.getId(),
                                                user.getName(),
                                                user.getEmail()));
        }

        @PutMapping("/me")
        public ResponseEntity<ProfileUpdateResponse> updateProfile(
                        @Valid @RequestBody ProfileUpdateRequest request,
                        Authentication authentication) {

                User updatedUser = userService.updateProfile(
                                authentication.getName(),
                                request.name(),
                                request.email());

                String newToken = jwtService.generateToken(
                                updatedUser.getEmail());

                UserResponse userResponse = new UserResponse(
                                updatedUser.getId(),
                                updatedUser.getName(),
                                updatedUser.getEmail());

                ProfileUpdateResponse response = new ProfileUpdateResponse(
                                userResponse,
                                newToken,
                                "Bearer");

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

        public record ChangePasswordRequest(

                        @NotBlank String currentPassword,

                        @NotBlank @Size(min = 8, max = 72) String newPassword,

                        @NotBlank @Size(min = 8, max = 72) String confirmPassword

        ) {
        }

        @PutMapping("/me/password")
        public ResponseEntity<Map<String, String>> changePassword(
                        @Valid @RequestBody ChangePasswordRequest request,
                        Authentication authentication) {

                userService.changePassword(
                                authentication.getName(),
                                request.currentPassword(),
                                request.newPassword(),
                                request.confirmPassword());

                return ResponseEntity.ok(
                                Map.of("message", "Password changed successfully"));
        }
}
