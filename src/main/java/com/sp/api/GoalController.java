package com.sp.api;

import com.sp.document.Goal;
import com.sp.repository.GoalRepository;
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
@RequestMapping("/api/goals")
public class GoalController {
    private final GoalRepository repository;

    public GoalController(GoalRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Goal> findAll(@RequestParam(required = false) String employeeId,
                              @RequestParam(required = false) String status) {
        List<Goal> all = employeeId == null || employeeId.isEmpty()
                ? repository.findAll()
                : repository.findByEmployeeId(employeeId);
        if (status == null || status.isEmpty()) return all;
        return all.stream().filter(item -> item.getStatus() != null && item.getStatus().name().equalsIgnoreCase(status))
                .collect(java.util.stream.Collectors.toList());
    }

    @PostMapping
    public Goal create(@RequestBody Goal goal) {
        goal.setGoalId(UUID.randomUUID().toString());
        return repository.save(goal);
    }

    @PutMapping("/{goalId}")
    public Goal update(@PathVariable String goalId, @RequestBody Goal goal) {
        goal.setGoalId(goalId);
        return repository.save(goal);
    }

    @DeleteMapping("/{goalId}")
    public void delete(@PathVariable String goalId) {
        repository.deleteById(goalId);
    }
}
