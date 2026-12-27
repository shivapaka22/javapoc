package com.sp.config;

import com.sp.document.LeaveType;
import com.sp.repository.LeaveTypeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {
    private final LeaveTypeRepository leaveTypeRepository;

    public DataSeeder(LeaveTypeRepository leaveTypeRepository) {
        this.leaveTypeRepository = leaveTypeRepository;
    }

    @Override
    public void run(String... args) {
        if (leaveTypeRepository.count() > 0) {
            return;
        }
        save("casual", "Casual Leave", 12, true);
        save("sick", "Sick Leave", 10, true);
        save("earned", "Earned Leave", 15, true);
        save("comp-off", "Comp-off", 5, true);
        save("unpaid", "Leave Without Pay", 0, false);
    }

    private void save(String id, String name, int days, boolean paid) {
        LeaveType type = new LeaveType();
        type.setLeaveTypeId(id);
        type.setName(name);
        type.setAnnualEntitlementDays(days);
        type.setPaid(paid);
        leaveTypeRepository.save(type);
    }
}
