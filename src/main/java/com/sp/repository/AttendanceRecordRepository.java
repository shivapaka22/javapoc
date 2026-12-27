package com.sp.repository;

import com.sp.document.AttendanceRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AttendanceRecordRepository extends MongoRepository<AttendanceRecord, String> {
    List<AttendanceRecord> findByEmployeeId(String employeeId);
}
