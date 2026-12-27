package com.sp.repository;

import com.sp.document.DepartmentDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface DepartmentRepository extends MongoRepository<DepartmentDocument, String> {
}
