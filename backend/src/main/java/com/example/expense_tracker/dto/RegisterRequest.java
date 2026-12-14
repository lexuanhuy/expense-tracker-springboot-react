package com.example.expense_tracker.dto;

public record RegisterRequest(
        String username,
        String password,
        String fullName
) {}