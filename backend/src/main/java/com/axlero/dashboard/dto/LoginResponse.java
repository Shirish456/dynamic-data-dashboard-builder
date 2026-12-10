
package com.axlero.dashboard.dto;

public record LoginResponse(
        String token,
        String tokenType,
        long expiresIn) {
}
