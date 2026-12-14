package com.example.expense_tracker.repository;

import com.example.expense_tracker.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByUserId(Long userId);
    List<Category> findByUserIdAndType(Long userId, String type);
    Optional<Category> findByIdAndUserId(Long id, Long userId);
}