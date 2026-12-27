package com.sp.repository;

import com.sp.document.AuditEvent;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AuditEventRepository extends MongoRepository<AuditEvent, String> {
    List<AuditEvent> findByEntityTypeAndEntityId(String entityType, String entityId);
}
