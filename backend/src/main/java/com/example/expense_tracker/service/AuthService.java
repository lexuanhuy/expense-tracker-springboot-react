package com.example.expense_tracker.service;

import com.example.expense_tracker.dto.AuthResponse;
import com.example.expense_tracker.dto.LoginRequest;
import com.example.expense_tracker.dto.RegisterRequest;
import com.example.expense_tracker.model.User;
import com.example.expense_tracker.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CategoryService categoryService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // Lưu tạm token -> userId trong bộ nhớ (đủ gọn cho đồ án; restart BE thì đăng nhập lại)
    private final Map<String, Long> tokenStore = new ConcurrentHashMap<>();

    public AuthService(UserRepository userRepository, CategoryService categoryService) {
        this.userRepository = userRepository;
        this.categoryService = categoryService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (req.username() == null || req.username().isBlank()
                || req.password() == null || req.password().isBlank()) {
            throw new IllegalArgumentException("Username và password không được để trống");
        }
        if (userRepository.existsByUsername(req.username().trim())) {
            throw new IllegalArgumentException("Tên đăng nhập đã tồn tại");
        }

        User user = new User();
        user.setUsername(req.username().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setFullName(
                (req.fullName() == null || req.fullName().isBlank())
                        ? req.username().trim()
                        : req.fullName().trim()
        );

        User saved = userRepository.save(user);
        categoryService.createDefaultCategories(saved);

        String token = UUID.randomUUID().toString();
        tokenStore.put(token, saved.getId());
        return new AuthResponse(token, saved.getId(), saved.getUsername(), saved.getFullName());
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByUsername(req.username().trim())
                .orElseThrow(() -> new IllegalArgumentException("Sai tên đăng nhập hoặc mật khẩu"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Sai tên đăng nhập hoặc mật khẩu");
        }

        String token = UUID.randomUUID().toString();
        tokenStore.put(token, user.getId());
        return new AuthResponse(token, user.getId(), user.getUsername(), user.getFullName());
    }

    public Long getUserIdByToken(String token) {
        return tokenStore.get(token);
    }

    public void logout(String token) {
        if (token != null) {
            tokenStore.remove(token);
        }
    }
}