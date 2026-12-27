package com.sp.dto;

import org.springframework.data.annotation.PersistenceConstructor;

public class Department {
    private final String departmentId;
    private final String name;
    private final String managerEmployeeId;

    @PersistenceConstructor
    public Department(String departmentId, String name, String managerEmployeeId) {
        this.departmentId = departmentId;
        this.name = name;
        this.managerEmployeeId = managerEmployeeId;
    }

    public String getDepartmentId() { return departmentId; }
    public String getName() { return name; }
    public String getManagerEmployeeId() { return managerEmployeeId; }

    @Override
    public String toString() {
        return name + " (" + departmentId + ")";
    }
}
