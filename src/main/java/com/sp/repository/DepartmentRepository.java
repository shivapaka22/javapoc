package com.sp.repository;

import com.sp.dto.Department;

import org.bson.Document;

import com.mongodb.client.MongoClient;
import com.mongodb.client.model.Filters;

/** CRUD repository for departments, keyed by departmentId. */
public final class DepartmentRepository extends MongoPojoRepository<Department> {
    public DepartmentRepository(String connectionString, String databaseName) {
        super(connectionString, databaseName, "departments");
    }

    public DepartmentRepository(MongoClient mongoClient, String databaseName) {
        super(mongoClient, databaseName, "departments");
    }

    public void insert(Department department) {
        insert(department.getDepartmentId(), department);
    }

    public boolean update(Department department) {
        return update(department.getDepartmentId(), department);
    }

    public boolean deleteByDepartmentId(String departmentId) {
        return deleteById(departmentId);
    }

    @Override
    protected Document toDocument(String id, Department department, Document existing) {
        return new Document("_id", id)
                .append("departmentId", department.getDepartmentId())
                .append("name", department.getName())
                .append("managerEmployeeId", department.getManagerEmployeeId());
    }

    @Override
    protected Department fromDocument(Document document) {
        return new Department(document.getString("departmentId"), document.getString("name"),
                document.getString("managerEmployeeId"));
    }

    @Override
    protected boolean canDelete(String id, Document document) {
        return !exists("employees", Filters.eq("departmentId", id));
    }
}
