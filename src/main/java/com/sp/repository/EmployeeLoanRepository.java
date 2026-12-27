package com.sp.repository;

import com.sp.document.EmployeeLoan;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface EmployeeLoanRepository extends MongoRepository<EmployeeLoan, String> {
    List<EmployeeLoan> findByEmployeeId(String employeeId);
}
