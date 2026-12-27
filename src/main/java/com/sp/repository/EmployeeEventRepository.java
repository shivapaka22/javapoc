package com.sp.repository;

import com.sp.document.EmployeeEvent;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface EmployeeEventRepository extends MongoRepository<EmployeeEvent, String> {
    List<EmployeeEvent> findByEmployeeId(String employeeId);
}
