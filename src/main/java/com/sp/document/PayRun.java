package com.sp.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

import java.util.ArrayList;
import java.util.List;

@Document("pay_runs")
public class PayRun {
    public enum Status { DRAFT, PROCESSED, PAID }

    @Id
    private String runId;
    private String period;
    private Status status = Status.DRAFT;
    private Instant processedAt;
    private String processedBy;
    private Instant createdAt = Instant.now();

    public String getRunId() { return runId; }
    public void setRunId(String runId) { this.runId = runId; }
    public String getPeriod() { return period; }
    public void setPeriod(String period) { this.period = period; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getProcessedAt() { return processedAt; }
    public void setProcessedAt(Instant processedAt) { this.processedAt = processedAt; }
    public String getProcessedBy() { return processedBy; }
    public void setProcessedBy(String processedBy) { this.processedBy = processedBy; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
