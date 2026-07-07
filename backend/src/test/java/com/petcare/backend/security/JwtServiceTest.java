package com.petcare.backend.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String SECRET =
            "c2VjcmV0LWtleS1mb3ItcGV0Y2FyZS1zeXN0ZW0tY2hhbmdlLW1lLXBsZWFzZS0xMjM0NTY3ODkw";

    private final JwtService jwtService = new JwtService(SECRET, 86_400_000L);

    private UserDetails user(String email) {
        return User.builder().username(email).password("x").authorities(List.of()).build();
    }

    @Test
    void generatesAndValidatesToken() {
        UserDetails userDetails = user("jane@petcare.com");
        String token = jwtService.generateToken(userDetails, Map.of("role", "CLIENT"));

        assertNotNull(token);
        assertEquals("jane@petcare.com", jwtService.extractUsername(token));
        assertTrue(jwtService.isTokenValid(token, userDetails));
    }

    @Test
    void tokenInvalidForDifferentUser() {
        String token = jwtService.generateToken(user("jane@petcare.com"), Map.of());
        assertFalse(jwtService.isTokenValid(token, user("bob@petcare.com")));
    }
}
