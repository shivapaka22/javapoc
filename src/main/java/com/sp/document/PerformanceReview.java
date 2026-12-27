package com.sp.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Document("performance_reviews")
public class PerformanceReview {
    public enum Status { DRAFT, SUBMITTED, ACKNOWLEDGED }

    @Id
    private String reviewId;
    private String cycleId;
    private String employeeId;
    private String reviewerEmployeeId;
    private Integer rating;
    private String strengths;
    private String improvements;
    private Status status = Status.DRAFT;
    private Instant submittedAt;
    private Instant createdAt = Instant.now();

    public String getReviewId() { return reviewId; }
    public void setReviewId(String reviewId) { this.reviewId = reviewId; }
    public String getCycleId() { return cycleId; }
    public void setCycleId(String cycleId) { this.cycleId = cycleId; }
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getReviewerEmployeeId() { return reviewerEmployeeId; }
    public void setReviewerEmployeeId(String reviewerEmployeeId) { this.reviewerEmployeeId = reviewerEmployeeId; }
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    public String getStrengths() { return strengths; }
    public void setStrengths(String strengths) { this.strengths = strengths; }
    public String getImprovements() { return improvements; }
    public void setImprovements(String improvements) { this.improvements = improvements; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
