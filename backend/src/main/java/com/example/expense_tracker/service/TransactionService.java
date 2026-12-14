package com.example.expense_tracker.service;

import com.example.expense_tracker.dto.DashboardSummaryResponse;
import com.example.expense_tracker.dto.DashboardSummaryResponse.CategoryBreakdown;
import com.example.expense_tracker.dto.TransactionRequest;
import com.example.expense_tracker.dto.TransactionResponse;
import com.example.expense_tracker.model.Category;
import com.example.expense_tracker.model.Transaction;
import com.example.expense_tracker.model.User;
import com.example.expense_tracker.repository.CategoryRepository;
import com.example.expense_tracker.repository.TransactionRepository;
import com.example.expense_tracker.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    public TransactionService(TransactionRepository transactionRepository,
                              UserRepository userRepository,
                              CategoryRepository categoryRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<TransactionResponse> getByMonth(Long userId, int year, int month, String type) {
        YearMonth ym = YearMonth.of(year, month);
        List<Transaction> list = transactionRepository.findAllByUserAndDateRange(
                userId, ym.atDay(1), ym.atEndOfMonth());

        return list.stream()
                .filter(t -> type == null || type.isBlank() || t.getType().equalsIgnoreCase(type.trim()))
                .map(this::toResponse)
                .toList();
    }

    public TransactionResponse create(Long userId, TransactionRequest req) {
        validateRequest(req);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));
        Category category = categoryRepository.findByIdAndUserId(req.categoryId(), userId)
                .orElseThrow(() -> new IllegalArgumentException("Danh mục không hợp lệ"));

        Transaction tx = new Transaction();
        tx.setUser(user);
        tx.setCategory(category);
        tx.setAmount(req.amount());
        tx.setType(req.type().trim().toUpperCase());
        tx.setSpentDate(req.spentDate() != null ? req.spentDate() : LocalDate.now());
        tx.setNote(req.note() != null ? req.note().trim() : null);

        return toResponse(transactionRepository.save(tx));
    }

    public TransactionResponse update(Long userId, Long txId, TransactionRequest req) {
        validateRequest(req);
        Transaction tx = transactionRepository.findByIdAndUserId(txId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy giao dịch"));
        Category category = categoryRepository.findByIdAndUserId(req.categoryId(), userId)
                .orElseThrow(() -> new IllegalArgumentException("Danh mục không hợp lệ"));

        tx.setCategory(category);
        tx.setAmount(req.amount());
        tx.setType(req.type().trim().toUpperCase());
        tx.setSpentDate(req.spentDate() != null ? req.spentDate() : tx.getSpentDate());
        tx.setNote(req.note() != null ? req.note().trim() : null);

        return toResponse(transactionRepository.save(tx));
    }

    public void delete(Long userId, Long txId) {
        Transaction tx = transactionRepository.findByIdAndUserId(txId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy giao dịch"));
        transactionRepository.delete(tx);
    }

    public DashboardSummaryResponse getSummary(Long userId, int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        List<Transaction> list = transactionRepository.findAllByUserAndDateRange(
                userId, ym.atDay(1), ym.atEndOfMonth());

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        Map<Long, CategoryBreakdown> breakdownMap = new LinkedHashMap<>();

        for (Transaction tx : list) {
            if ("INCOME".equalsIgnoreCase(tx.getType())) {
                totalIncome = totalIncome.add(tx.getAmount());
            } else if ("EXPENSE".equalsIgnoreCase(tx.getType())) {
                totalExpense = totalExpense.add(tx.getAmount());

                Category cat = tx.getCategory();
                CategoryBreakdown existing = breakdownMap.get(cat.getId());
                if (existing == null) {
                    breakdownMap.put(cat.getId(), new CategoryBreakdown(
                            cat.getId(), cat.getName(), cat.getColor(), tx.getAmount()));
                } else {
                    breakdownMap.put(cat.getId(), new CategoryBreakdown(
                            cat.getId(), cat.getName(), cat.getColor(),
                            existing.totalAmount().add(tx.getAmount())));
                }
            }
        }

        return new DashboardSummaryResponse(
                totalIncome,
                totalExpense,
                totalIncome.subtract(totalExpense),
                List.copyOf(breakdownMap.values())
        );
    }

    private void validateRequest(TransactionRequest req) {
        if (req.amount() == null || req.amount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Số tiền phải lớn hơn 0");
        }
        if (req.categoryId() == null) {
            throw new IllegalArgumentException("Vui lòng chọn danh mục");
        }
        if (req.type() == null || (!"INCOME".equalsIgnoreCase(req.type()) && !"EXPENSE".equalsIgnoreCase(req.type()))) {
            throw new IllegalArgumentException("Loại giao dịch phải là INCOME hoặc EXPENSE");
        }
    }

    private TransactionResponse toResponse(Transaction t) {
        Category c = t.getCategory();
        return new TransactionResponse(
                t.getId(),
                t.getAmount(),
                t.getType(),
                t.getSpentDate(),
                t.getNote(),
                c.getId(),
                c.getName(),
                c.getIcon(),
                c.getColor()
        );
    }
}