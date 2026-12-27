package com.sp.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document("headcount_plans")
public class HeadcountPlan {
    @Id
    private String planId;
    private String departmentId;
    private int fiscalYear;
    private int budgetedHeadcount;
    private String notes;
    private Instant createdAt = Instant.now();

    public String getPlanId() { return planId; }
    public void setPlanId(String planId) { this.planId = planId; }
    public String getDepartmentId() { return departmentId; }
    public void setDepartmentId(String departmentId) { this.departmentId = departmentId; }
    public int getFiscalYear() { return fiscalYear; }
    public void setFiscalYear(int fiscalYear) { this.fiscalYear = fiscalYear; }
    public int getBudgetedHeadcount() { return budgetedHeadcount; }
    public void setBudgetedHeadcount(int budgetedHeadcount) { this.budgetedHeadcount = budgetedHeadcount; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
