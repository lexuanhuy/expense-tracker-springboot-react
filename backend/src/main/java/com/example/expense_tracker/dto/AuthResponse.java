package com.example.expense_tracker.dto;

public record AuthResponse(
        String token,
        Long userId,
        String username,
        String fullName
) {}
