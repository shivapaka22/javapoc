package com.sp.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Document("leave_types")
public class LeaveType {
    @Id
    private String leaveTypeId;
    private String name;
    private int annualEntitlementDays;
    private boolean paid;
    private Instant createdAt = Instant.now();

    public String getLeaveTypeId() { return leaveTypeId; }
    public void setLeaveTypeId(String leaveTypeId) { this.leaveTypeId = leaveTypeId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getAnnualEntitlementDays() { return annualEntitlementDays; }
    public void setAnnualEntitlementDays(int annualEntitlementDays) { this.annualEntitlementDays = annualEntitlementDays; }
    public boolean isPaid() { return paid; }
    public void setPaid(boolean paid) { this.paid = paid; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
