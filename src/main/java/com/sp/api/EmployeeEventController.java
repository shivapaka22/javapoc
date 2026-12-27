package com.sp.api;

import com.sp.document.EmployeeEvent;
import com.sp.repository.EmployeeEventRepository;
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
@RequestMapping("/api/employee-events")
public class EmployeeEventController {
    private final EmployeeEventRepository repository;

    public EmployeeEventController(EmployeeEventRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<EmployeeEvent> findAll(@RequestParam(required = false) String employeeId) {
        return employeeId == null || employeeId.isEmpty()
                ? repository.findAll()
                : repository.findByEmployeeId(employeeId);
    }

    @PostMapping
    public EmployeeEvent create(@RequestBody EmployeeEvent event) {
        event.setEventId(UUID.randomUUID().toString());
        return repository.save(event);
    }

    @PutMapping("/{eventId}")
    public EmployeeEvent update(@PathVariable String eventId, @RequestBody EmployeeEvent event) {
        event.setEventId(eventId);
        return repository.save(event);
    }

    @DeleteMapping("/{eventId}")
    public void delete(@PathVariable String eventId) {
        repository.deleteById(eventId);
    }
}
