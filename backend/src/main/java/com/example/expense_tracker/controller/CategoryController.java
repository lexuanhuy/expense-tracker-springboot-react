package com.example.expense_tracker.controller;

import com.example.expense_tracker.dto.CategoryRequest;
import com.example.expense_tracker.dto.CategoryResponse;
import com.example.expense_tracker.service.CategoryService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> list(HttpServletRequest request,
                                       @RequestParam(required = false) String type) {
        Long userId = (Long) request.getAttribute("currentUserId");
        return categoryService.getAllByUser(userId, type);
    }

    @PostMapping
    public ResponseEntity<?> create(HttpServletRequest request,
                                    @RequestBody CategoryRequest req) {
        try {
            Long userId = (Long) request.getAttribute("currentUserId");
            return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.create(userId, req));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(HttpServletRequest request,
                                    @PathVariable Long id,
                                    @RequestBody CategoryRequest req) {
        try {
            Long userId = (Long) request.getAttribute("currentUserId");
            return ResponseEntity.ok(categoryService.update(userId, id, req));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(HttpServletRequest request,
                                    @PathVariable Long id) {
        try {
            Long userId = (Long) request.getAttribute("currentUserId");
            categoryService.delete(userId, id);
            return ResponseEntity.ok(Map.of("message", "Đã xóa danh mục"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}