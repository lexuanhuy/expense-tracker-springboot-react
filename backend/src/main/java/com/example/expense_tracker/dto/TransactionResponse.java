package com.example.expense_tracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionResponse(
        Long id,
        BigDecimal amount,
        String type,
        LocalDate spentDate,
        String note,
        Long categoryId,
        String categoryName,
        String categoryIcon,
        String categoryColor
) {}