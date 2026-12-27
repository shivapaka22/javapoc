package com.sp.repository;

import com.sp.document.HeadcountPlan;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface HeadcountPlanRepository extends MongoRepository<HeadcountPlan, String> {
    List<HeadcountPlan> findByDepartmentId(String departmentId);
}
