package com.sp.repository;

import com.sp.dto.Project;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.bson.Document;

import com.mongodb.client.MongoClient;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.Updates;
import com.mongodb.client.model.UpdateOptions;

/** CRUD repository for projects and their employee membership references. */
public final class ProjectRepository extends MongoPojoRepository<Project> {
    public ProjectRepository(String connectionString, String databaseName) {
        super(connectionString, databaseName, "projects");
    }

    public ProjectRepository(MongoClient mongoClient, String databaseName) {
        super(mongoClient, databaseName, "projects");
    }

    public void insert(Project project, List<String> employeeIds) {
        insert(project.getProjectId(), project);
        setEmployeeMembership(project.getProjectId(), employeeIds);
    }

    public boolean update(Project project, List<String> employeeIds) {
        if (!update(project.getProjectId(), project)) {
            return false;
        }
        setEmployeeMembership(project.getProjectId(), employeeIds);
        return true;
    }

    public boolean deleteByProjectId(String projectId) {
        return deleteById(projectId);
    }

    @Override
    protected Document toDocument(String id, Project project, Document existing) {
        List<String> employeeIds = existing == null
                ? Collections.<String>emptyList()
                : existing.getList("employeeIds", String.class, Collections.<String>emptyList());
        return new Document("_id", id)
                .append("projectId", project.getProjectId())
                .append("name", project.getName())
                .append("startDate", project.getStartDate() == null ? null : project.getStartDate().toString())
                .append("endDate", project.getEndDate() == null ? null : project.getEndDate().toString())
                .append("employeeIds", new ArrayList<String>(employeeIds));
    }

    @Override
    protected Project fromDocument(Document document) {
        String startDate = document.getString("startDate");
        String endDate = document.getString("endDate");
        return new Project(document.getString("projectId"), document.getString("name"),
                startDate == null ? null : java.time.LocalDate.parse(startDate),
                endDate == null ? null : java.time.LocalDate.parse(endDate));
    }

    @Override
    protected void afterWrite(String id, Project project, Document previous, Document current) {
        List<String> previousEmployeeIds = previous == null ? Collections.<String>emptyList()
                : previous.getList("employeeIds", String.class, Collections.<String>emptyList());
        List<String> currentEmployeeIds = current.getList("employeeIds", String.class, Collections.<String>emptyList());
        for (String employeeId : previousEmployeeIds) {
            if (!currentEmployeeIds.contains(employeeId)) {
                database.getCollection("employees").updateOne(
                        Filters.eq("_id", employeeId), Updates.pull("projectIds", id));
            }
        }
        setEmployeeMembership(id, currentEmployeeIds);
    }

    @Override
    protected void beforeDelete(String id, Document document) {
        List<String> employeeIds = document.getList("employeeIds", String.class, Collections.<String>emptyList());
        for (String employeeId : employeeIds) {
            database.getCollection("employees").updateOne(
                    Filters.eq("_id", employeeId), Updates.pull("projectIds", id));
        }
    }

    private void setEmployeeMembership(String projectId, List<String> employeeIds) {
        List<String> members = employeeIds == null ? Collections.<String>emptyList() : employeeIds;
        Document existing = collection.find(com.mongodb.client.model.Filters.eq("_id", projectId)).first();
        List<String> oldMembers = existing == null ? Collections.<String>emptyList()
                : existing.getList("employeeIds", String.class, Collections.<String>emptyList());
        for (String oldEmployeeId : oldMembers) {
            if (!members.contains(oldEmployeeId)) {
                database.getCollection("employees").updateOne(Filters.eq("_id", oldEmployeeId),
                        Updates.pull("projectIds", projectId));
            }
        }
        database.getCollection("projects").updateOne(Filters.eq("_id", projectId),
                Updates.set("employeeIds", new ArrayList<String>(members)), new UpdateOptions());
        for (String employeeId : members) {
            database.getCollection("employees").updateOne(Filters.eq("_id", employeeId),
                    Updates.addToSet("projectIds", projectId));
        }
    }
}
