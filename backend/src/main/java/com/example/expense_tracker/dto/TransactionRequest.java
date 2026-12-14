package com.example.expense_tracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionRequest(
        Long categoryId,
        BigDecimal amount,
        String type,          // INCOME hoặc EXPENSE
        LocalDate spentDate,  // định dạng YYYY-MM-DD
        String note
) {}