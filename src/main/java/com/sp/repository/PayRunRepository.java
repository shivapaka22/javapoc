package com.sp.repository;

import com.sp.document.PayRun;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface PayRunRepository extends MongoRepository<PayRun, String> {
    Optional<PayRun> findByPeriod(String period);
}
