package com.sp.api;

import com.sp.document.LeaveRequest;
import com.sp.document.LeaveType;
import com.sp.repository.LeaveRequestRepository;
import com.sp.repository.LeaveTypeRepository;
import com.sp.service.LeaveService;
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
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class LeaveController {
    private final LeaveRequestRepository requestRepository;
    private final LeaveTypeRepository typeRepository;
    private final LeaveService leaveService;

    public LeaveController(LeaveRequestRepository requestRepository, LeaveTypeRepository typeRepository,
                           LeaveService leaveService) {
        this.requestRepository = requestRepository;
        this.typeRepository = typeRepository;
        this.leaveService = leaveService;
    }

    @GetMapping("/leave-types")
    public List<LeaveType> leaveTypes() {
        return typeRepository.findAll();
    }

    @GetMapping("/leave-requests")
    public List<LeaveRequest> findAll(@RequestParam(required = false) String employeeId,
                                      @RequestParam(required = false) String status) {
        List<LeaveRequest> all = employeeId == null || employeeId.isEmpty()
                ? requestRepository.findAll()
                : requestRepository.findByEmployeeId(employeeId);
        if (status == null || status.isEmpty()) return all;
        return all.stream().filter(item -> item.getStatus() != null && item.getStatus().name().equalsIgnoreCase(status))
                .collect(java.util.stream.Collectors.toList());
    }

    @GetMapping("/leave-balances")
    public List<Map<String, Object>> balances(@RequestParam String employeeId, @RequestParam(defaultValue = "0") int year) {
        int resolvedYear = year > 0 ? year : java.time.LocalDate.now().getYear();
        return leaveService.balances(employeeId, resolvedYear);
    }

    @PostMapping("/leave-requests")
    public LeaveRequest create(@RequestBody LeaveRequest request) {
        request.setRequestId(UUID.randomUUID().toString());
        return requestRepository.save(request);
    }

    @PutMapping("/leave-requests/{requestId}")
    public LeaveRequest update(@PathVariable String requestId, @RequestBody LeaveRequest request) {
        request.setRequestId(requestId);
        return requestRepository.save(request);
    }

    @PostMapping("/leave-requests/{requestId}/approve")
    public LeaveRequest approve(@PathVariable String requestId, @RequestParam(required = false) String approverId) {
        return leaveService.decide(requestId, true, approverId);
    }

    @PostMapping("/leave-requests/{requestId}/reject")
    public LeaveRequest reject(@PathVariable String requestId, @RequestParam(required = false) String approverId) {
        return leaveService.decide(requestId, false, approverId);
    }

    @DeleteMapping("/leave-requests/{requestId}")
    public void delete(@PathVariable String requestId) {
        requestRepository.deleteById(requestId);
    }
}
