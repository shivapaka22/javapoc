package com.sp.repository;

import com.sp.document.EmployeeDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface EmployeeDocumentRepository extends MongoRepository<EmployeeDocument, String> {
    List<EmployeeDocument> findByEmployeeId(String employeeId);
}
