package com.sp.repository;

import com.sp.document.Goal;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface GoalRepository extends MongoRepository<Goal, String> {
    List<Goal> findByEmployeeId(String employeeId);
}
