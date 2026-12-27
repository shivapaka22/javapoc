package com.sp.repository;

import com.sp.document.Payslip;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PayslipRepository extends MongoRepository<Payslip, String> {
    List<Payslip> findByEmployeeId(String employeeId);
    List<Payslip> findByPayRunId(String payRunId);
}
