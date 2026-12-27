package com.sp.service;

import com.sp.api.dto.EmployeeRequest;
import com.sp.dto.Address;
import com.sp.dto.Department;
import com.sp.dto.Employee;
import com.sp.dto.PayrollRecord;
import com.sp.dto.Project;
import com.sp.dto.Skill;
import com.sp.document.DepartmentDocument;
import com.sp.repository.DepartmentRepository;
import com.sp.repository.EmployeeRepository;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmployeeService {
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final AuditService auditService;

    public EmployeeService(EmployeeRepository employeeRepository, DepartmentRepository departmentRepository,
                           AuditService auditService) {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.auditService = auditService;
    }

    public Employee create(EmployeeRequest request) {
        String employeeId = requireEmployeeId(request.getEmployeeId());
        if (employeeRepository.existsById(employeeId)) {
            throw new DuplicateEmployeeException(employeeId);
        }
        Employee employee = toEmployee(employeeId, request);
        try {
            Employee saved = employeeRepository.save(employee);
            auditService.record("Employee", employeeId, "CREATE", describe(saved));
            return saved;
        } catch (DuplicateKeyException exception) {
            throw new DuplicateEmployeeException(employeeId);
        }
    }

    public Employee getById(String employeeId) {
        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EmployeeNotFoundException(employeeId));
    }

    public List<Employee> getAll() {
        return employeeRepository.findAll();
    }

    public Employee update(String employeeId, EmployeeRequest request) {
        if (request.getEmployeeId() != null && !request.getEmployeeId().trim().equals(employeeId)) {
            throw new IllegalArgumentException("employeeId in request body must match the URL");
        }
        Employee previous = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EmployeeNotFoundException(employeeId));
        Employee employee = toEmployee(employeeId, request);
        try {
            Employee saved = employeeRepository.save(employee);
            auditService.record("Employee", employeeId, "UPDATE", describeChanges(previous, saved));
            return saved;
        } catch (DuplicateKeyException exception) {
            throw new DuplicateEmployeeException(employeeId);
        }
    }

    public void delete(String employeeId) {
        Employee previous = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EmployeeNotFoundException(employeeId));
        employeeRepository.deleteById(employeeId);
        auditService.record("Employee", employeeId, "DELETE", describe(previous));
    }

    private static String describe(Employee employee) {
        return employee.getFirstName() + " " + employee.getLastName()
                + " | jobTitle=" + employee.getJobTitle()
                + " | salary=" + employee.getSalary()
                + " | department=" + (employee.getDepartment() == null ? "none" : employee.getDepartment().getDepartmentId())
                + " | active=" + employee.isActive();
    }

    private static String describeChanges(Employee before, Employee after) {
        StringBuilder changes = new StringBuilder();
        if (!java.util.Objects.equals(before.getJobTitle(), after.getJobTitle())) {
            append(changes, "jobTitle " + before.getJobTitle() + " -> " + after.getJobTitle());
        }
        if (before.getSalary() != after.getSalary()) {
            append(changes, "salary " + before.getSalary() + " -> " + after.getSalary());
        }
        String beforeDept = before.getDepartment() == null ? null : before.getDepartment().getDepartmentId();
        String afterDept = after.getDepartment() == null ? null : after.getDepartment().getDepartmentId();
        if (!java.util.Objects.equals(beforeDept, afterDept)) {
            append(changes, "department " + beforeDept + " -> " + afterDept);
        }
        if (before.isActive() != after.isActive()) {
            append(changes, "active " + before.isActive() + " -> " + after.isActive());
        }
        return changes.length() == 0 ? "no field changes" : changes.toString();
    }

    private static void append(StringBuilder builder, String change) {
        if (builder.length() > 0) builder.append("; ");
        builder.append(change);
    }

    private Employee toEmployee(String employeeId, EmployeeRequest request) {
        EmployeeRequest.AddressRequest addressRequest = request.getAddress();
        Address address = addressRequest == null ? null : new Address(addressRequest.getStreet(), addressRequest.getCity(),
                addressRequest.getState(), addressRequest.getPostalCode(), addressRequest.getCountry());

        Department department = resolveDepartment(request.getDepartment());

        List<Skill> skills = safe(request.getSkills()).stream()
                .map(skill -> new Skill(skill.getName(), skill.getProficiencyLevel()))
                .collect(Collectors.toList());
        List<Project> projects = safe(request.getProjects()).stream()
                .map(project -> new Project(project.getProjectId(), project.getName(), project.getStartDate(), project.getEndDate()))
                .collect(Collectors.toList());
        List<PayrollRecord> payrollRecords = safe(request.getPayrollRecords()).stream()
                .map(record -> new PayrollRecord(record.getPeriodStart(), record.getPeriodEnd(),
                        record.getGrossPay(), record.getDeductions()))
                .collect(Collectors.toList());

        return new Employee(employeeId, request.getFirstName(), request.getLastName(), request.getBirthDate(),
                address, department, request.getJobTitle(), request.getSalary(), request.isActive(),
                skills, projects, payrollRecords, request.getHireDate());
    }

    private Department resolveDepartment(EmployeeRequest.DepartmentRequest request) {
        if (request == null) {
            return null;
        }
        String departmentId = request.getDepartmentId() == null ? "" : request.getDepartmentId().trim();
        if (departmentId.isEmpty()) {
            return null;
        }
        DepartmentDocument stored = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new IllegalArgumentException("Unknown department: " + departmentId));
        String managerEmployeeId = request.getManagerEmployeeId();
        if (managerEmployeeId == null || managerEmployeeId.trim().isEmpty()) {
            managerEmployeeId = stored.getManagerEmployeeId();
        } else {
            managerEmployeeId = managerEmployeeId.trim();
        }
        if (managerEmployeeId != null && !managerEmployeeId.isEmpty()
                && !employeeRepository.existsById(managerEmployeeId)) {
            throw new IllegalArgumentException("Unknown manager employee: " + managerEmployeeId);
        }
        return new Department(stored.getDepartmentId(), stored.getName(), managerEmployeeId);
    }

    private static String requireEmployeeId(String employeeId) {
        if (employeeId == null || employeeId.trim().isEmpty()) {
            throw new IllegalArgumentException("employeeId is required");
        }
        return employeeId.trim();
    }

    private static <T> List<T> safe(List<T> values) {
        return values == null ? Collections.<T>emptyList() : values;
    }

    public static class DuplicateEmployeeException extends RuntimeException {
        public DuplicateEmployeeException(String employeeId) {
            super("Employee already exists: " + employeeId);
        }
    }

    public static class EmployeeNotFoundException extends RuntimeException {
        public EmployeeNotFoundException(String employeeId) {
            super("Employee not found: " + employeeId);
        }
    }
}
