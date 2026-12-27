package com.sp.repository;

import com.sp.document.ReviewCycle;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ReviewCycleRepository extends MongoRepository<ReviewCycle, String> {
}
