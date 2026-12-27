package com.sp.api;

import com.sp.document.PerformanceReview;
import com.sp.document.ReviewCycle;
import com.sp.repository.PerformanceReviewRepository;
import com.sp.repository.ReviewCycleRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class PerformanceController {
    private final ReviewCycleRepository cycleRepository;
    private final PerformanceReviewRepository reviewRepository;

    public PerformanceController(ReviewCycleRepository cycleRepository, PerformanceReviewRepository reviewRepository) {
        this.cycleRepository = cycleRepository;
        this.reviewRepository = reviewRepository;
    }

    @GetMapping("/review-cycles")
    public List<ReviewCycle> cycles() {
        return cycleRepository.findAll();
    }

    @PostMapping("/review-cycles")
    public ReviewCycle createCycle(@RequestBody ReviewCycle cycle) {
        cycle.setCycleId(UUID.randomUUID().toString());
        return cycleRepository.save(cycle);
    }

    @PutMapping("/review-cycles/{cycleId}")
    public ReviewCycle updateCycle(@PathVariable String cycleId, @RequestBody ReviewCycle cycle) {
        cycle.setCycleId(cycleId);
        return cycleRepository.save(cycle);
    }

    @DeleteMapping("/review-cycles/{cycleId}")
    public void deleteCycle(@PathVariable String cycleId) {
        cycleRepository.deleteById(cycleId);
    }

    @GetMapping("/reviews")
    public List<PerformanceReview> reviews(@RequestParam(required = false) String employeeId,
                                           @RequestParam(required = false) String cycleId) {
        List<PerformanceReview> all = employeeId == null || employeeId.isEmpty()
                ? reviewRepository.findAll()
                : reviewRepository.findByEmployeeId(employeeId);
        if (cycleId == null || cycleId.isEmpty()) return all;
        return all.stream().filter(item -> cycleId.equals(item.getCycleId()))
                .collect(java.util.stream.Collectors.toList());
    }

    @PostMapping("/reviews")
    public PerformanceReview createReview(@RequestBody PerformanceReview review) {
        review.setReviewId(UUID.randomUUID().toString());
        return reviewRepository.save(review);
    }

    @PutMapping("/reviews/{reviewId}")
    public PerformanceReview updateReview(@PathVariable String reviewId, @RequestBody PerformanceReview review) {
        review.setReviewId(reviewId);
        return reviewRepository.save(review);
    }

    @PostMapping("/reviews/{reviewId}/submit")
    public PerformanceReview submit(@PathVariable String reviewId) {
        PerformanceReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found: " + reviewId));
        if (review.getRating() == null) {
            throw new IllegalArgumentException("Rating is required before submitting");
        }
        review.setStatus(PerformanceReview.Status.SUBMITTED);
        review.setSubmittedAt(Instant.now());
        return reviewRepository.save(review);
    }

    @DeleteMapping("/reviews/{reviewId}")
    public void deleteReview(@PathVariable String reviewId) {
        reviewRepository.deleteById(reviewId);
    }
}
