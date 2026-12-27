package com.sp.api;

import com.sp.document.AuditEvent;
import com.sp.repository.AuditEventRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit-events")
public class AuditController {
    private final AuditEventRepository repository;

    public AuditController(AuditEventRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<AuditEvent> findAll(@RequestParam(required = false) String entityType,
                                    @RequestParam(required = false) String entityId) {
        if (entityType != null && !entityType.isEmpty() && entityId != null && !entityId.isEmpty()) {
            return repository.findByEntityTypeAndEntityId(entityType, entityId);
        }
        return repository.findAll();
    }
}
