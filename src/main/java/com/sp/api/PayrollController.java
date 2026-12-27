package com.sp.api;

import com.sp.document.PayRun;
import com.sp.document.Payslip;
import com.sp.repository.PayRunRepository;
import com.sp.repository.PayslipRepository;
import com.sp.service.PayrollService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/payroll")
public class PayrollController {
    private final PayRunRepository payRunRepository;
    private final PayslipRepository payslipRepository;
    private final PayrollService payrollService;

    public PayrollController(PayRunRepository payRunRepository, PayslipRepository payslipRepository,
                             PayrollService payrollService) {
        this.payRunRepository = payRunRepository;
        this.payslipRepository = payslipRepository;
        this.payrollService = payrollService;
    }

    @GetMapping("/runs")
    public List<PayRun> runs() {
        return payRunRepository.findAll();
    }

    @PostMapping("/runs")
    public PayRun createRun(@RequestParam String period, @RequestParam(required = false) String processedBy) {
        return payrollService.createRun(YearMonth.parse(period));
    }

    @PostMapping("/runs/{runId}/process")
    public PayRun process(@PathVariable String runId, @RequestParam(required = false) String processedBy) {
        return payrollService.processRun(runId, processedBy);
    }

    @GetMapping("/payslips")
    public List<Payslip> payslips(@RequestParam(required = false) String payRunId,
                                  @RequestParam(required = false) String employeeId) {
        List<Payslip> all = payRunId != null && !payRunId.isEmpty()
                ? payslipRepository.findByPayRunId(payRunId)
                : payslipRepository.findAll();
        if (employeeId == null || employeeId.isEmpty()) return all;
        return all.stream().filter(item -> employeeId.equals(item.getEmployeeId()))
                .collect(java.util.stream.Collectors.toList());
    }

    @PostMapping("/payslips/{payslipId}/pay")
    public Payslip markPaid(@PathVariable String payslipId) {
        return payrollService.markPaid(payslipId);
    }
}
