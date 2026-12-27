package com.sp.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

import java.util.ArrayList;
import java.util.List;

@Document("payslips")
public class Payslip {
    public enum Status { GENERATED, PAID }

    public static class PayComponent {
        private String label;
        private BigDecimal amount;

        public PayComponent() { }
        public PayComponent(String label, BigDecimal amount) {
            this.label = label;
            this.amount = amount;
        }

        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
    }

    @Id
    private String payslipId;
    private String payRunId;
    private String employeeId;
    private String period;
    private List<PayComponent> earnings = new ArrayList<PayComponent>();
    private List<PayComponent> deductions = new ArrayList<PayComponent>();
    private BigDecimal grossPay = BigDecimal.ZERO;
    private BigDecimal totalDeductions = BigDecimal.ZERO;
    private BigDecimal netPay = BigDecimal.ZERO;
    private Status status = Status.GENERATED;
    private Instant createdAt = Instant.now();

    public String getPayslipId() { return payslipId; }
    public void setPayslipId(String payslipId) { this.payslipId = payslipId; }
    public String getPayRunId() { return payRunId; }
    public void setPayRunId(String payRunId) { this.payRunId = payRunId; }
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getPeriod() { return period; }
    public void setPeriod(String period) { this.period = period; }
    public List<PayComponent> getEarnings() { return earnings; }
    public void setEarnings(List<PayComponent> earnings) { this.earnings = earnings; }
    public List<PayComponent> getDeductions() { return deductions; }
    public void setDeductions(List<PayComponent> deductions) { this.deductions = deductions; }
    public BigDecimal getGrossPay() { return grossPay; }
    public void setGrossPay(BigDecimal grossPay) { this.grossPay = grossPay; }
    public BigDecimal getTotalDeductions() { return totalDeductions; }
    public void setTotalDeductions(BigDecimal totalDeductions) { this.totalDeductions = totalDeductions; }
    public BigDecimal getNetPay() { return netPay; }
    public void setNetPay(BigDecimal netPay) { this.netPay = netPay; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
