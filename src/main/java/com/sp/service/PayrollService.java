package com.sp.service;

import com.sp.dto.Employee;
import com.sp.document.PayRun;
import com.sp.document.Payslip;
import com.sp.repository.EmployeeRepository;
import com.sp.repository.PayRunRepository;
import com.sp.repository.PayslipRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class PayrollService {
    private static final BigDecimal TAX_RATE = new BigDecimal("0.10");

    private final PayRunRepository payRunRepository;
    private final PayslipRepository payslipRepository;
    private final EmployeeRepository employeeRepository;

    public PayrollService(PayRunRepository payRunRepository, PayslipRepository payslipRepository,
                          EmployeeRepository employeeRepository) {
        this.payRunRepository = payRunRepository;
        this.payslipRepository = payslipRepository;
        this.employeeRepository = employeeRepository;
    }

    public PayRun createRun(YearMonth period) {
        PayRun existing = payRunRepository.findByPeriod(period.toString()).orElse(null);
        if (existing != null) {
            return existing;
        }
        PayRun run = new PayRun();
        run.setRunId(UUID.randomUUID().toString());
        run.setPeriod(period.toString());
        PayRun saved = payRunRepository.save(run);
        generatePayslips(saved);
        return saved;
    }

    public PayRun processRun(String runId, String processedBy) {
        PayRun run = payRunRepository.findById(runId)
                .orElseThrow(() -> new IllegalArgumentException("Pay run not found: " + runId));
        if (run.getStatus() != PayRun.Status.DRAFT) {
            throw new IllegalArgumentException("Pay run already processed: " + run.getStatus());
        }
        run.setStatus(PayRun.Status.PROCESSED);
        run.setProcessedAt(Instant.now());
        run.setProcessedBy(processedBy);
        return payRunRepository.save(run);
    }

    public Payslip markPaid(String payslipId) {
        Payslip payslip = payslipRepository.findById(payslipId)
                .orElseThrow(() -> new IllegalArgumentException("Payslip not found: " + payslipId));
        payslip.setStatus(Payslip.Status.PAID);
        Payslip saved = payslipRepository.save(payslip);
        PayRun run = payRunRepository.findById(payslip.getPayRunId()).orElse(null);
        if (run != null && payslipRepository.findByPayRunId(run.getRunId()).stream()
                .allMatch(item -> item.getStatus() == Payslip.Status.PAID)) {
            run.setStatus(PayRun.Status.PAID);
            payRunRepository.save(run);
        }
        return saved;
    }

    private void generatePayslips(PayRun run) {
        for (Employee employee : employeeRepository.findAll()) {
            if (!employee.isActive() || employee.getSalary() <= 0) continue;
            BigDecimal monthly = BigDecimal.valueOf(employee.getSalary())
                    .divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
            BigDecimal tax = monthly.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);

            Payslip payslip = new Payslip();
            payslip.setPayslipId(run.getRunId() + "-" + employee.getEmployeeId());
            payslip.setPayRunId(run.getRunId());
            payslip.setEmployeeId(employee.getEmployeeId());
            payslip.setPeriod(run.getPeriod());
            List<Payslip.PayComponent> earnings = new ArrayList<Payslip.PayComponent>();
            earnings.add(new Payslip.PayComponent("Base Salary", monthly));
            payslip.setEarnings(earnings);
            List<Payslip.PayComponent> deductions = new ArrayList<Payslip.PayComponent>();
            deductions.add(new Payslip.PayComponent("Income Tax (10%)", tax));
            payslip.setDeductions(deductions);
            payslip.setGrossPay(monthly);
            payslip.setTotalDeductions(tax);
            payslip.setNetPay(monthly.subtract(tax));
            payslipRepository.save(payslip);
        }
    }
}
