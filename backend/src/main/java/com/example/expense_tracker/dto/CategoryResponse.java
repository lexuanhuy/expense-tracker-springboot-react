package com.example.expense_tracker.dto;

public record CategoryResponse(
        Long id,
        String name,
        String type,
        String icon,
        String color
) {}