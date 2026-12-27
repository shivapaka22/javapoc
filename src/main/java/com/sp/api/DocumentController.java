package com.sp.api;

import com.sp.document.EmployeeDocument;
import com.sp.repository.EmployeeDocumentRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/employee-documents")
public class DocumentController {
    private final EmployeeDocumentRepository repository;

    public DocumentController(EmployeeDocumentRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<EmployeeDocument> findAll(@RequestParam(required = false) String employeeId) {
        return employeeId == null || employeeId.isEmpty()
                ? repository.findAll()
                : repository.findByEmployeeId(employeeId);
    }

    @PostMapping
    public EmployeeDocument create(@RequestBody EmployeeDocument document) {
        document.setDocumentId(UUID.randomUUID().toString());
        return repository.save(document);
    }

    @PutMapping("/{documentId}")
    public EmployeeDocument update(@PathVariable String documentId, @RequestBody EmployeeDocument document) {
        document.setDocumentId(documentId);
        return repository.save(document);
    }

    @DeleteMapping("/{documentId}")
    public void delete(@PathVariable String documentId) {
        repository.deleteById(documentId);
    }
}
