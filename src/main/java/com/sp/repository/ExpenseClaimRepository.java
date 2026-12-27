package com.sp.repository;

import com.sp.document.ExpenseClaim;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ExpenseClaimRepository extends MongoRepository<ExpenseClaim, String> {
    List<ExpenseClaim> findByEmployeeId(String employeeId);
}
