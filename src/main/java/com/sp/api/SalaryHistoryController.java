package com.sp.api;

import com.sp.document.SalaryHistory;
import com.sp.repository.SalaryHistoryRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/salary-history")
public class SalaryHistoryController {
    private final SalaryHistoryRepository repository;

    public SalaryHistoryController(SalaryHistoryRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<SalaryHistory> findAll(@RequestParam(required = false) String employeeId) {
        return employeeId == null || employeeId.isEmpty()
                ? repository.findAll()
                : repository.findByEmployeeId(employeeId);
    }

    @PostMapping
    public SalaryHistory create(@RequestBody SalaryHistory entry) {
        entry.setHistoryId(UUID.randomUUID().toString());
        return repository.save(entry);
    }

    @PutMapping("/{historyId}")
    public SalaryHistory update(@PathVariable String historyId, @RequestBody SalaryHistory entry) {
        entry.setHistoryId(historyId);
        return repository.save(entry);
    }

    @DeleteMapping("/{historyId}")
    public void delete(@PathVariable String historyId) {
        repository.deleteById(historyId);
    }
}
