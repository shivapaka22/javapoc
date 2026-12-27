package com.sp.repository;

import com.sp.document.SalaryHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SalaryHistoryRepository extends MongoRepository<SalaryHistory, String> {
    List<SalaryHistory> findByEmployeeId(String employeeId);
}
