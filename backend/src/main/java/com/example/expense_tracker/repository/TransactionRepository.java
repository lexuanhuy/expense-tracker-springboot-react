package com.example.expense_tracker.repository;

import com.example.expense_tracker.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("""
            SELECT t FROM Transaction t
            JOIN FETCH t.category
            WHERE t.user.id = :userId
              AND t.spentDate BETWEEN :startDate AND :endDate
            ORDER BY t.spentDate DESC, t.id DESC
            """)
    List<Transaction> findAllByUserAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);
}