package com.example.expense_tracker.service;

import com.example.expense_tracker.dto.CategoryRequest;
import com.example.expense_tracker.dto.CategoryResponse;
import com.example.expense_tracker.model.Category;
import com.example.expense_tracker.model.User;
import com.example.expense_tracker.repository.CategoryRepository;
import com.example.expense_tracker.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CategoryService(CategoryRepository categoryRepository, UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    public void createDefaultCategories(User user) {
        List<Category> defaults = List.of(
                buildCategory("Ăn uống", "EXPENSE", "utensils", "#EF4444", user),
                buildCategory("Di chuyển", "EXPENSE", "car", "#F97316", user),
                buildCategory("Mua sắm", "EXPENSE", "shopping-bag", "#EC4899", user),
                buildCategory("Hóa đơn", "EXPENSE", "receipt", "#8B5CF6", user),
                buildCategory("Giải trí", "EXPENSE", "gamepad", "#06B6D4", user),
                buildCategory("Lương", "INCOME", "wallet", "#22C55E", user),
                buildCategory("Thưởng", "INCOME", "gift", "#14B8A6", user),
                buildCategory("Thu nhập khác", "INCOME", "coins", "#3B82F6", user)
        );
        categoryRepository.saveAll(defaults);
    }

    public List<CategoryResponse> getAllByUser(Long userId, String type) {
        List<Category> list = (type == null || type.isBlank())
                ? categoryRepository.findByUserId(userId)
                : categoryRepository.findByUserIdAndType(userId, type.trim().toUpperCase());

        return list.stream().map(this::toResponse).toList();
    }

    public CategoryResponse create(Long userId, CategoryRequest req) {
        validateRequest(req);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));

        Category category = new Category();
        category.setName(req.name().trim());
        category.setType(req.type().trim().toUpperCase());
        category.setIcon(req.icon() != null && !req.icon().isBlank() ? req.icon().trim() : "tag");
        category.setColor(req.color() != null && !req.color().isBlank() ? req.color().trim() : "#64748B");
        category.setUser(user);

        return toResponse(categoryRepository.save(category));
    }

    public CategoryResponse update(Long userId, Long categoryId, CategoryRequest req) {
        validateRequest(req);
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục"));

        category.setName(req.name().trim());
        category.setType(req.type().trim().toUpperCase());
        if (req.icon() != null && !req.icon().isBlank()) {
            category.setIcon(req.icon().trim());
        }
        if (req.color() != null && !req.color().isBlank()) {
            category.setColor(req.color().trim());
        }

        return toResponse(categoryRepository.save(category));
    }

    public void delete(Long userId, Long categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục"));
        categoryRepository.delete(category);
    }

    private void validateRequest(CategoryRequest req) {
        if (req.name() == null || req.name().isBlank()) {
            throw new IllegalArgumentException("Tên danh mục không được để trống");
        }
        if (req.type() == null || (!"INCOME".equalsIgnoreCase(req.type()) && !"EXPENSE".equalsIgnoreCase(req.type()))) {
            throw new IllegalArgumentException("Loại danh mục phải là INCOME hoặc EXPENSE");
        }
    }

    private Category buildCategory(String name, String type, String icon, String color, User user) {
        Category c = new Category();
        c.setName(name);
        c.setType(type);
        c.setIcon(icon);
        c.setColor(color);
        c.setUser(user);
        return c;
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getType(), c.getIcon(), c.getColor());
    }
}