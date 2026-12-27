package com.sp.dto;

import java.time.LocalDate;

import org.springframework.data.annotation.PersistenceConstructor;

public class Project {
    private final String projectId;
    private final String name;
    private final LocalDate startDate;
    private final LocalDate endDate;

    @PersistenceConstructor
    public Project(String projectId, String name, LocalDate startDate, LocalDate endDate) {
        this.projectId = projectId;
        this.name = name;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public String getProjectId() { return projectId; }
    public String getName() { return name; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }

    @Override
    public String toString() {
        return name + " (" + projectId + ")";
    }
}
