package com.sp.service;

import com.sp.dto.Address;
import com.sp.dto.Department;
import com.sp.dto.Employee;
import com.sp.dto.PayrollRecord;
import com.sp.dto.Project;
import com.sp.dto.Skill;
import com.sp.api.dto.EmployeeRequest;
import com.sp.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EmployeeService {
    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    public Employee create(EmployeeRequest request) {
        if (request.getEmployeeId() == null || request.getEmployeeId().trim().isEmpty()) {
            throw new IllegalArgumentException("employeeId is required");
        }
        String employeeId = request.getEmployeeId().trim();
        if (employeeRepository.findByEmployeeId(employeeId).isPresent()) {
            throw new DuplicateEmployeeException(employeeId);
        }
        Employee employee = toEmployee(employeeId, request);
        employeeRepository.insert(employee);
        return employee;
    }

    public Employee getById(String employeeId) {
        Optional<Employee> employee = employeeRepository.findByEmployeeId(employeeId);
        return employee.orElseThrow(() -> new EmployeeNotFoundException(employeeId));
    }

    public List<Employee> getAll() {
        return employeeRepository.findAll();
    }

    public Employee update(String employeeId, EmployeeRequest request) {
        if (request.getEmployeeId() != null && !request.getEmployeeId().trim().equals(employeeId)) {
            throw new IllegalArgumentException("employeeId in request body must match the URL");
        }
        Employee employee = toEmployee(employeeId, request);
        if (!employeeRepository.update(employee)) {
            throw new EmployeeNotFoundException(employeeId);
        }
        return employee;
    }

    public void delete(String employeeId) {
        if (!employeeRepository.deleteByEmployeeId(employeeId)) {
            throw new EmployeeNotFoundException(employeeId);
        }
    }

    private Employee toEmployee(String employeeId, EmployeeRequest request) {
        EmployeeRequest.AddressRequest addressRequest = request.getAddress();
        Address address = addressRequest == null ? null : new Address(addressRequest.getStreet(), addressRequest.getCity(),
                addressRequest.getState(), addressRequest.getPostalCode(), addressRequest.getCountry());

        EmployeeRequest.DepartmentRequest departmentRequest = request.getDepartment();
        Department department = departmentRequest == null ? null : new Department(departmentRequest.getDepartmentId(),
                departmentRequest.getName(), departmentRequest.getManagerEmployeeId());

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
