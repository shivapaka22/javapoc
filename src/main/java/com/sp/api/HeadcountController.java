package com.sp.api;

import com.sp.document.HeadcountPlan;
import com.sp.repository.HeadcountPlanRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/headcount-plans")
public class HeadcountController {
    private final HeadcountPlanRepository repository;

    public HeadcountController(HeadcountPlanRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<HeadcountPlan> findAll(@RequestParam(required = false) String departmentId) {
        return departmentId == null || departmentId.isEmpty()
                ? repository.findAll()
                : repository.findByDepartmentId(departmentId);
    }

    @PostMapping
    public HeadcountPlan create(@RequestBody HeadcountPlan plan) {
        plan.setPlanId(UUID.randomUUID().toString());
        return repository.save(plan);
    }

    @PutMapping("/{planId}")
    public HeadcountPlan update(@PathVariable String planId, @RequestBody HeadcountPlan plan) {
        plan.setPlanId(planId);
        return repository.save(plan);
    }

    @DeleteMapping("/{planId}")
    public void delete(@PathVariable String planId) {
        repository.deleteById(planId);
    }
}
