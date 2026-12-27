package com.sp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.data.annotation.PersistenceConstructor;

public class PayrollRecord {
    private final LocalDate periodStart;
    private final LocalDate periodEnd;
    private final BigDecimal grossPay;
    private final BigDecimal deductions;

    @PersistenceConstructor
    public PayrollRecord(LocalDate periodStart, LocalDate periodEnd,
                         BigDecimal grossPay, BigDecimal deductions) {
        this.periodStart = periodStart;
        this.periodEnd = periodEnd;
        this.grossPay = grossPay;
        this.deductions = deductions;
    }

    public LocalDate getPeriodStart() { return periodStart; }
    public LocalDate getPeriodEnd() { return periodEnd; }
    public BigDecimal getGrossPay() { return grossPay; }
    public BigDecimal getDeductions() { return deductions; }
    public BigDecimal getNetPay() { return grossPay.subtract(deductions); }

    @Override
    public String toString() {
        return periodStart + " to " + periodEnd + ": net pay " + getNetPay();
    }
}
