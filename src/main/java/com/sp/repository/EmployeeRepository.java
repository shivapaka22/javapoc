package com.sp.repository;

import com.sp.dto.Address;
import com.sp.dto.Department;
import com.sp.dto.Employee;
import com.sp.dto.PayrollRecord;
import com.sp.dto.Project;
import com.sp.dto.Skill;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.bson.Document;
import org.bson.types.Decimal128;
import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.MongoDatabase;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.ReplaceOptions;
import com.mongodb.client.model.Updates;

/**
 * CRUD repository for Employee and its normalized related collections.
 * The collection layout matches src/main/resources/seed-company.js.
 */
public final class EmployeeRepository implements AutoCloseable {
    private final MongoClient mongoClient;
    private final MongoDatabase database;
    private final MongoCollection<Document> employees;
    private final MongoCollection<Document> addresses;
    private final MongoCollection<Document> departments;
    private final MongoCollection<Document> skills;
    private final MongoCollection<Document> projects;
    private final MongoCollection<Document> payrollRecords;
    private final boolean ownsClient;

    /** Creates and owns a MongoDB client for the supplied connection string. */
    public EmployeeRepository(String connectionString, String databaseName) {
        this(MongoClients.create(connectionString), databaseName, true);
    }

    /** Uses a caller-owned client; closing this repository does not close that client. */
    public EmployeeRepository(MongoClient mongoClient, String databaseName) {
        this(mongoClient, databaseName, false);
    }

    private EmployeeRepository(MongoClient mongoClient, String databaseName, boolean ownsClient) {
        if (mongoClient == null || databaseName == null || databaseName.trim().isEmpty()) {
            throw new IllegalArgumentException("MongoClient and databaseName are required");
        }
        this.mongoClient = mongoClient;
        this.database = mongoClient.getDatabase(databaseName);
        this.employees = database.getCollection("employees");
        this.addresses = database.getCollection("addresses");
        this.departments = database.getCollection("departments");
        this.skills = database.getCollection("skills");
        this.projects = database.getCollection("projects");
        this.payrollRecords = database.getCollection("payrollRecords");
        this.ownsClient = ownsClient;
    }

    /** Inserts a new employee and writes the related documents and references. */
    public void insert(Employee employee) {
        requireEmployee(employee);
        String employeeId = employee.getEmployeeId();
        if (employees.find(Filters.eq("_id", employeeId)).first() != null) {
            throw new IllegalArgumentException("Employee already exists: " + employeeId);
        }
        writeRelatedDocuments(employee);
        employees.insertOne(toDocument(employee));
    }

    public Optional<Employee> findByEmployeeId(String employeeId) {
        requireId(employeeId);
        Document document = employees.find(Filters.eq("_id", employeeId)).first();
        return document == null ? Optional.<Employee>empty() : Optional.of(toEmployee(document));
    }

    public List<Employee> findAll() {
        List<Employee> result = new ArrayList<Employee>();
        for (Document document : employees.find()) {
            result.add(toEmployee(document));
        }
        return result;
    }

    /** Replaces an existing employee and reconciles its owned relationship records. */
    public boolean update(Employee employee) {
        requireEmployee(employee);
        String employeeId = employee.getEmployeeId();
        Document oldDocument = employees.find(Filters.eq("_id", employeeId)).first();
        if (oldDocument == null) {
            return false;
        }

        removeProjectMemberships(oldDocument.getList("projectIds", String.class, Collections.<String>emptyList()), employeeId);
        skills.deleteMany(Filters.eq("employeeId", employeeId));
        payrollRecords.deleteMany(Filters.eq("employeeId", employeeId));
        writeRelatedDocuments(employee);
        employees.replaceOne(Filters.eq("_id", employeeId), toDocument(employee));

        String oldAddressId = oldDocument.getString("addressId");
        String newAddressId = employee.getAddress() == null ? null : addressId(employeeId);
        if (oldAddressId != null && !oldAddressId.equals(newAddressId)) {
            addresses.deleteOne(Filters.eq("_id", oldAddressId));
        }
        return true;
    }

    /** Deletes the employee and its owned address, skills, payroll, and project links. */
    public boolean deleteByEmployeeId(String employeeId) {
        requireId(employeeId);
        Document oldDocument = employees.find(Filters.eq("_id", employeeId)).first();
        if (oldDocument == null) {
            return false;
        }

        employees.deleteOne(Filters.eq("_id", employeeId));
        addresses.deleteOne(Filters.eq("_id", oldDocument.getString("addressId")));
        skills.deleteMany(Filters.eq("employeeId", employeeId));
        payrollRecords.deleteMany(Filters.eq("employeeId", employeeId));
        removeProjectMemberships(oldDocument.getList("projectIds", String.class, Collections.<String>emptyList()), employeeId);
        departments.updateMany(Filters.eq("managerEmployeeId", employeeId), Updates.set("managerEmployeeId", null));
        return true;
    }

    private void writeRelatedDocuments(Employee employee) {
        String employeeId = employee.getEmployeeId();
        Address address = employee.getAddress();
        if (address != null) {
            Document addressDocument = new Document("_id", addressId(employeeId))
                    .append("street", address.getStreet())
                    .append("city", address.getCity())
                    .append("state", address.getState())
                    .append("postalCode", address.getPostalCode())
                    .append("country", address.getCountry());
            addresses.replaceOne(Filters.eq("_id", addressId(employeeId)), addressDocument, new ReplaceOptions().upsert(true));
        }

        Department department = employee.getDepartment();
        if (department != null) {
            Document departmentDocument = new Document("_id", department.getDepartmentId())
                    .append("departmentId", department.getDepartmentId())
                    .append("name", department.getName())
                    .append("managerEmployeeId", department.getManagerEmployeeId());
            departments.replaceOne(Filters.eq("_id", department.getDepartmentId()), departmentDocument, new ReplaceOptions().upsert(true));
        }

        for (Skill skill : employee.getSkills()) {
            String skillId = skillId(employeeId, skill.getName());
            Document skillDocument = new Document("_id", skillId)
                    .append("employeeId", employeeId)
                    .append("name", skill.getName())
                    .append("proficiencyLevel", skill.getProficiencyLevel());
            skills.replaceOne(Filters.eq("_id", skillId), skillDocument, new ReplaceOptions().upsert(true));
        }

        for (Project project : employee.getProjects()) {
            Document projectFields = new Document("projectId", project.getProjectId())
                    .append("name", project.getName())
                    .append("startDate", dateString(project.getStartDate()))
                    .append("endDate", dateString(project.getEndDate()));
            projects.updateOne(
                    Filters.eq("_id", project.getProjectId()),
                    Updates.combine(
                            Updates.set("projectId", project.getProjectId()),
                            Updates.set("name", projectFields.getString("name")),
                            Updates.set("startDate", projectFields.getString("startDate")),
                            Updates.set("endDate", projectFields.getString("endDate")),
                            Updates.addToSet("employeeIds", employeeId)),
                    new com.mongodb.client.model.UpdateOptions().upsert(true));
        }

        for (PayrollRecord record : employee.getPayrollRecords()) {
            String recordId = payrollId(employeeId, record.getPeriodStart());
            Document payrollDocument = new Document("_id", recordId)
                    .append("employeeId", employeeId)
                    .append("periodStart", dateString(record.getPeriodStart()))
                    .append("periodEnd", dateString(record.getPeriodEnd()))
                    .append("grossPay", new Decimal128(record.getGrossPay()))
                    .append("deductions", new Decimal128(record.getDeductions()));
            payrollRecords.replaceOne(Filters.eq("_id", recordId), payrollDocument, new ReplaceOptions().upsert(true));
        }
    }

    private Document toDocument(Employee employee) {
        String employeeId = employee.getEmployeeId();
        Document document = new Document("_id", employeeId)
                .append("employeeId", employeeId)
                .append("firstName", employee.getFirstName())
                .append("lastName", employee.getLastName())
                .append("birthDate", dateString(employee.getBirthDate()))
                .append("addressId", employee.getAddress() == null ? null : addressId(employeeId))
                .append("departmentId", employee.getDepartment() == null ? null : employee.getDepartment().getDepartmentId())
                .append("jobTitle", employee.getJobTitle())
                .append("salary", employee.getSalary())
                .append("active", employee.isActive())
                .append("skillIds", employee.getSkills().stream()
                        .map(skill -> skillId(employeeId, skill.getName())).collect(Collectors.toList()))
                .append("projectIds", employee.getProjects().stream()
                        .map(Project::getProjectId).collect(Collectors.toList()))
                .append("payrollRecordIds", employee.getPayrollRecords().stream()
                        .map(record -> payrollId(employeeId, record.getPeriodStart())).collect(Collectors.toList()))
                .append("hireDate", dateString(employee.getHireDate()));
        return document;
    }

    private Employee toEmployee(Document document) {
        String employeeId = document.getString("employeeId");
        Document addressDocument = addresses.find(Filters.eq("_id", document.getString("addressId"))).first();
        Address address = addressDocument == null ? null : new Address(
                addressDocument.getString("street"), addressDocument.getString("city"),
                addressDocument.getString("state"), addressDocument.getString("postalCode"),
                addressDocument.getString("country"));

        Document departmentDocument = departments.find(Filters.eq("_id", document.getString("departmentId"))).first();
        Department department = departmentDocument == null ? null : new Department(
                departmentDocument.getString("departmentId"), departmentDocument.getString("name"),
                departmentDocument.getString("managerEmployeeId"));

        List<Skill> employeeSkills = new ArrayList<Skill>();
        for (String id : stringList(document, "skillIds")) {
            Document skillDocument = skills.find(Filters.eq("_id", id)).first();
            if (skillDocument != null) {
                employeeSkills.add(new Skill(skillDocument.getString("name"), skillDocument.getInteger("proficiencyLevel")));
            }
        }

        List<Project> employeeProjects = new ArrayList<Project>();
        for (String id : stringList(document, "projectIds")) {
            Document projectDocument = projects.find(Filters.eq("_id", id)).first();
            if (projectDocument != null) {
                employeeProjects.add(new Project(projectDocument.getString("projectId"), projectDocument.getString("name"),
                        parseDate(projectDocument.getString("startDate")), parseDate(projectDocument.getString("endDate"))));
            }
        }

        List<PayrollRecord> employeePayroll = new ArrayList<PayrollRecord>();
        for (String id : stringList(document, "payrollRecordIds")) {
            Document payrollDocument = payrollRecords.find(Filters.eq("_id", id)).first();
            if (payrollDocument != null) {
                employeePayroll.add(new PayrollRecord(
                        parseDate(payrollDocument.getString("periodStart")),
                        parseDate(payrollDocument.getString("periodEnd")),
                        decimalValue(payrollDocument.get("grossPay")),
                        decimalValue(payrollDocument.get("deductions"))));
            }
        }

        return new Employee(employeeId, document.getString("firstName"), document.getString("lastName"),
                parseDate(document.getString("birthDate")), address, department, document.getString("jobTitle"),
                doubleValue(document.get("salary")), Boolean.TRUE.equals(document.getBoolean("active")),
                employeeSkills, employeeProjects, employeePayroll, parseDate(document.getString("hireDate")));
    }

    private void removeProjectMemberships(List<String> projectIds, String employeeId) {
        for (String projectId : projectIds) {
            projects.updateOne(Filters.eq("_id", projectId), Updates.pull("employeeIds", employeeId));
        }
    }

    private static List<String> stringList(Document document, String key) {
        List<String> values = document.getList(key, String.class);
        return values == null ? Collections.<String>emptyList() : values;
    }

    private static BigDecimal decimalValue(Object value) {
        if (value instanceof Decimal128) {
            return ((Decimal128) value).bigDecimalValue();
        }
        if (value instanceof BigDecimal) {
            return (BigDecimal) value;
        }
        if (value instanceof Number) {
            return BigDecimal.valueOf(((Number) value).doubleValue());
        }
        throw new IllegalStateException("Missing or invalid payroll amount: " + value);
    }

    private static double doubleValue(Object value) {
        if (value instanceof Number) {
            return ((Number) value).doubleValue();
        }
        if (value instanceof Decimal128) {
            return ((Decimal128) value).doubleValue();
        }
        throw new IllegalStateException("Missing or invalid numeric value: " + value);
    }

    private static String dateString(LocalDate date) {
        return date == null ? null : date.toString();
    }

    private static LocalDate parseDate(String value) {
        return value == null ? null : LocalDate.parse(value);
    }

    private static String addressId(String employeeId) {
        return "A-" + employeeId;
    }

    private static String skillId(String employeeId, String name) {
        String normalizedName = name.trim().toUpperCase().replaceAll("[^A-Z0-9]+", "-");
        return employeeId + "-" + normalizedName;
    }

    private static String payrollId(String employeeId, LocalDate periodStart) {
        if (periodStart == null) {
            throw new IllegalArgumentException("Payroll periodStart is required");
        }
        return employeeId + "-" + periodStart.toString().substring(0, 7);
    }

    private static void requireEmployee(Employee employee) {
        if (employee == null) {
            throw new IllegalArgumentException("Employee is required");
        }
        requireId(employee.getEmployeeId());
    }

    private static void requireId(String employeeId) {
        if (employeeId == null || employeeId.trim().isEmpty()) {
            throw new IllegalArgumentException("employeeId is required");
        }
    }

    @Override
    public void close() {
        if (ownsClient) {
            mongoClient.close();
        }
    }
}
