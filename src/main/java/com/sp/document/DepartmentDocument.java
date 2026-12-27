package com.sp.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.PersistenceConstructor;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("departments")
public class DepartmentDocument {
    @Id
    private final String departmentId;
    private final String name;
    private final String managerEmployeeId;

    @PersistenceConstructor
    public DepartmentDocument(String departmentId, String name, String managerEmployeeId) {
        this.departmentId = departmentId;
        this.name = name;
        this.managerEmployeeId = managerEmployeeId;
    }

    public String getDepartmentId() { return departmentId; }
    public String getName() { return name; }
    public String getManagerEmployeeId() { return managerEmployeeId; }
}
