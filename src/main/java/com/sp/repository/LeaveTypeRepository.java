package com.sp.repository;

import com.sp.document.LeaveType;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface LeaveTypeRepository extends MongoRepository<LeaveType, String> {
}
