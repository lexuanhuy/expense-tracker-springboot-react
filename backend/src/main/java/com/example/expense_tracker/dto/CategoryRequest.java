package com.example.expense_tracker.dto;

public record CategoryRequest(
        String name,
        String type,   // INCOME hoặc EXPENSE
        String icon,
        String color
) {}