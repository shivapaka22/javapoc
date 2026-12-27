package com.sp.api;

import com.sp.document.AttendanceRecord;
import com.sp.repository.AttendanceRecordRepository;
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
@RequestMapping("/api/attendance-records")
public class AttendanceController {
    private final AttendanceRecordRepository repository;

    public AttendanceController(AttendanceRecordRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<AttendanceRecord> findAll(@RequestParam(required = false) String employeeId) {
        return employeeId == null || employeeId.isEmpty()
                ? repository.findAll()
                : repository.findByEmployeeId(employeeId);
    }

    @PostMapping
    public AttendanceRecord create(@RequestBody AttendanceRecord record) {
        record.setRecordId(UUID.randomUUID().toString());
        return repository.save(record);
    }

    @PutMapping("/{recordId}")
    public AttendanceRecord update(@PathVariable String recordId, @RequestBody AttendanceRecord record) {
        record.setRecordId(recordId);
        return repository.save(record);
    }

    @DeleteMapping("/{recordId}")
    public void delete(@PathVariable String recordId) {
        repository.deleteById(recordId);
    }
}
