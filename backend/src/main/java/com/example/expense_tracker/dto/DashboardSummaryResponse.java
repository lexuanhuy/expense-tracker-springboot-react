package com.example.expense_tracker.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
        BigDecimal totalIncome,
        BigDecimal totalExpense,
        BigDecimal balance,
        List<CategoryBreakdown> expenseByCategory
) {
    public record CategoryBreakdown(
            Long categoryId,
            String categoryName,
            String categoryColor,
            BigDecimal totalAmount
    ) {}
}