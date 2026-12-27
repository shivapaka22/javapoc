package com.sp.api;

import com.sp.document.ExpenseClaim;
import com.sp.repository.ExpenseClaimRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/expense-claims")
public class ExpenseController {
    private final ExpenseClaimRepository repository;

    public ExpenseController(ExpenseClaimRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<ExpenseClaim> findAll(@RequestParam(required = false) String employeeId,
                                      @RequestParam(required = false) String status) {
        List<ExpenseClaim> all = employeeId == null || employeeId.isEmpty()
                ? repository.findAll()
                : repository.findByEmployeeId(employeeId);
        if (status == null || status.isEmpty()) return all;
        return all.stream().filter(item -> item.getStatus() != null && item.getStatus().name().equalsIgnoreCase(status))
                .collect(java.util.stream.Collectors.toList());
    }

    @PostMapping
    public ExpenseClaim create(@RequestBody ExpenseClaim claim) {
        claim.setClaimId(UUID.randomUUID().toString());
        return repository.save(claim);
    }

    @PutMapping("/{claimId}")
    public ExpenseClaim update(@PathVariable String claimId, @RequestBody ExpenseClaim claim) {
        claim.setClaimId(claimId);
        return repository.save(claim);
    }

    @PostMapping("/{claimId}/approve")
    public ExpenseClaim approve(@PathVariable String claimId, @RequestParam(required = false) String approverId) {
        return decide(claimId, ExpenseClaim.Status.APPROVED, approverId);
    }

    @PostMapping("/{claimId}/reject")
    public ExpenseClaim reject(@PathVariable String claimId, @RequestParam(required = false) String approverId) {
        return decide(claimId, ExpenseClaim.Status.REJECTED, approverId);
    }

    @PostMapping("/{claimId}/reimburse")
    public ExpenseClaim reimburse(@PathVariable String claimId) {
        ExpenseClaim claim = repository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Expense claim not found: " + claimId));
        if (claim.getStatus() != ExpenseClaim.Status.APPROVED) {
            throw new IllegalArgumentException("Only approved claims can be reimbursed");
        }
        claim.setStatus(ExpenseClaim.Status.REIMBURSED);
        return repository.save(claim);
    }

    private ExpenseClaim decide(String claimId, ExpenseClaim.Status status, String approverId) {
        ExpenseClaim claim = repository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Expense claim not found: " + claimId));
        if (claim.getStatus() != ExpenseClaim.Status.PENDING) {
            throw new IllegalArgumentException("Expense claim already decided: " + claim.getStatus());
        }
        claim.setStatus(status);
        claim.setApproverEmployeeId(approverId);
        claim.setDecidedAt(Instant.now());
        return repository.save(claim);
    }

    @DeleteMapping("/{claimId}")
    public void delete(@PathVariable String claimId) {
        repository.deleteById(claimId);
    }
}
