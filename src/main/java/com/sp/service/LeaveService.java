package com.sp.service;

import com.sp.document.LeaveRequest;
import com.sp.document.LeaveType;
import com.sp.repository.LeaveRequestRepository;
import com.sp.repository.LeaveTypeRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class LeaveService {
    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveTypeRepository leaveTypeRepository;

    public LeaveService(LeaveRequestRepository leaveRequestRepository, LeaveTypeRepository leaveTypeRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveTypeRepository = leaveTypeRepository;
    }

    public LeaveRequest decide(String requestId, boolean approved, String approverEmployeeId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Leave request not found: " + requestId));
        if (request.getStatus() != LeaveRequest.Status.PENDING) {
            throw new IllegalArgumentException("Leave request already decided: " + request.getStatus());
        }
        request.setStatus(approved ? LeaveRequest.Status.APPROVED : LeaveRequest.Status.REJECTED);
        request.setApproverEmployeeId(approverEmployeeId);
        request.setDecidedAt(Instant.now());
        return leaveRequestRepository.save(request);
    }

    public List<Map<String, Object>> balances(String employeeId, int year) {
        List<Map<String, Object>> result = new ArrayList<Map<String, Object>>();
        List<LeaveRequest> requests = leaveRequestRepository.findByEmployeeId(employeeId);
        for (LeaveType type : leaveTypeRepository.findAll()) {
            int used = 0;
            int pending = 0;
            for (LeaveRequest request : requests) {
                if (!type.getName().equalsIgnoreCase(request.getLeaveType())) continue;
                if (!overlapsYear(request, year)) continue;
                int days = days(request);
                if (request.getStatus() == LeaveRequest.Status.APPROVED) used += days;
                if (request.getStatus() == LeaveRequest.Status.PENDING) pending += days;
            }
            Map<String, Object> row = new LinkedHashMap<String, Object>();
            row.put("leaveType", type.getName());
            row.put("entitled", type.getAnnualEntitlementDays());
            row.put("used", used);
            row.put("pending", pending);
            row.put("remaining", Math.max(0, type.getAnnualEntitlementDays() - used - pending));
            result.add(row);
        }
        return result;
    }

    private static boolean overlapsYear(LeaveRequest request, int year) {
        return request.getStartDate() != null && request.getEndDate() != null
                && request.getStartDate().getYear() <= year && request.getEndDate().getYear() >= year;
    }

    private static int days(LeaveRequest request) {
        if (request.getStartDate() == null || request.getEndDate() == null) return 0;
        return (int) (ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1);
    }
}
