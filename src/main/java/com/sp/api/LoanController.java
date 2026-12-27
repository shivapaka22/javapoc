package com.sp.api;

import com.sp.document.EmployeeLoan;
import com.sp.repository.EmployeeLoanRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/employee-loans")
public class LoanController {
    private final EmployeeLoanRepository repository;

    public LoanController(EmployeeLoanRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<EmployeeLoan> findAll(@RequestParam(required = false) String employeeId,
                                      @RequestParam(required = false) String status) {
        List<EmployeeLoan> all = employeeId == null || employeeId.isEmpty()
                ? repository.findAll()
                : repository.findByEmployeeId(employeeId);
        if (status == null || status.isEmpty()) return all;
        return all.stream().filter(item -> item.getStatus() != null && item.getStatus().name().equalsIgnoreCase(status))
                .collect(Collectors.toList());
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        List<EmployeeLoan> loans = repository.findAll();
        BigDecimal outstanding = loans.stream()
                .filter(loan -> loan.getStatus() == EmployeeLoan.Status.ACTIVE)
                .map(loan -> loan.getPrincipal() == null ? BigDecimal.ZERO
                        : loan.getPrincipal().subtract(loan.getRepaidAmount() == null ? BigDecimal.ZERO : loan.getRepaidAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return java.util.Collections.singletonMap("outstandingPrincipal", outstanding);
    }

    @PostMapping
    public EmployeeLoan create(@RequestBody EmployeeLoan loan) {
        loan.setLoanId(UUID.randomUUID().toString());
        return repository.save(loan);
    }

    @PutMapping("/{loanId}")
    public EmployeeLoan update(@PathVariable String loanId, @RequestBody EmployeeLoan loan) {
        loan.setLoanId(loanId);
        return repository.save(loan);
    }

    @PostMapping("/{loanId}/repay")
    public EmployeeLoan repay(@PathVariable String loanId, @RequestBody Map<String, BigDecimal> body) {
        EmployeeLoan loan = repository.findById(loanId)
                .orElseThrow(() -> new IllegalArgumentException("Loan not found: " + loanId));
        BigDecimal amount = body.get("amount");
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Repayment amount must be positive");
        }
        loan.setRepaidAmount((loan.getRepaidAmount() == null ? BigDecimal.ZERO : loan.getRepaidAmount()).add(amount));
        BigDecimal outstanding = loan.getPrincipal() == null ? BigDecimal.ZERO
                : loan.getPrincipal().subtract(loan.getRepaidAmount());
        if (outstanding.signum() <= 0) {
            loan.setStatus(EmployeeLoan.Status.CLOSED);
        }
        return repository.save(loan);
    }

    @DeleteMapping("/{loanId}")
    public void delete(@PathVariable String loanId) {
        repository.deleteById(loanId);
    }
}
