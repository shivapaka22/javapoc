package com.sp.api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import javax.validation.Valid;
import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.Min;
import javax.validation.constraints.Max;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

/** Mutable JSON request model mapped to the immutable Employee domain object. */
public class EmployeeRequest {
    private String employeeId;
    @NotBlank
    private String firstName;
    @NotBlank
    private String lastName;
    private LocalDate birthDate;
    @Valid
    private AddressRequest address;
    @Valid
    private DepartmentRequest department;
    private String jobTitle;
    @DecimalMin("0.0")
    private double salary;
    private boolean active;
    @Valid
    private List<SkillRequest> skills = new ArrayList<SkillRequest>();
    @Valid
    private List<ProjectRequest> projects = new ArrayList<ProjectRequest>();
    @Valid
    private List<PayrollRecordRequest> payrollRecords = new ArrayList<PayrollRecordRequest>();
    private LocalDate hireDate;

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public LocalDate getBirthDate() { return birthDate; }
    public void setBirthDate(LocalDate birthDate) { this.birthDate = birthDate; }
    public AddressRequest getAddress() { return address; }
    public void setAddress(AddressRequest address) { this.address = address; }
    public DepartmentRequest getDepartment() { return department; }
    public void setDepartment(DepartmentRequest department) { this.department = department; }
    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public double getSalary() { return salary; }
    public void setSalary(double salary) { this.salary = salary; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public List<SkillRequest> getSkills() { return skills; }
    public void setSkills(List<SkillRequest> skills) { this.skills = skills; }
    public List<ProjectRequest> getProjects() { return projects; }
    public void setProjects(List<ProjectRequest> projects) { this.projects = projects; }
    public List<PayrollRecordRequest> getPayrollRecords() { return payrollRecords; }
    public void setPayrollRecords(List<PayrollRecordRequest> payrollRecords) { this.payrollRecords = payrollRecords; }
    public LocalDate getHireDate() { return hireDate; }
    public void setHireDate(LocalDate hireDate) { this.hireDate = hireDate; }

    public static class AddressRequest {
        private String street;
        private String city;
        private String state;
        private String postalCode;
        private String country;
        public String getStreet() { return street; }
        public void setStreet(String street) { this.street = street; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getPostalCode() { return postalCode; }
        public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }
    }

    public static class DepartmentRequest {
        @NotBlank
        private String departmentId;
        @NotBlank
        private String name;
        private String managerEmployeeId;
        public String getDepartmentId() { return departmentId; }
        public void setDepartmentId(String departmentId) { this.departmentId = departmentId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getManagerEmployeeId() { return managerEmployeeId; }
        public void setManagerEmployeeId(String managerEmployeeId) { this.managerEmployeeId = managerEmployeeId; }
    }

    public static class SkillRequest {
        @NotBlank
        private String name;
        @Min(1)
        @Max(5)
        private int proficiencyLevel;
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public int getProficiencyLevel() { return proficiencyLevel; }
        public void setProficiencyLevel(int proficiencyLevel) { this.proficiencyLevel = proficiencyLevel; }
    }

    public static class ProjectRequest {
        @NotBlank
        private String projectId;
        @NotBlank
        private String name;
        private LocalDate startDate;
        private LocalDate endDate;
        public String getProjectId() { return projectId; }
        public void setProjectId(String projectId) { this.projectId = projectId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
        public LocalDate getEndDate() { return endDate; }
        public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    }

    public static class PayrollRecordRequest {
        @NotNull
        private LocalDate periodStart;
        @NotNull
        private LocalDate periodEnd;
        @NotNull
        @DecimalMin("0.0")
        private BigDecimal grossPay;
        @NotNull
        @DecimalMin("0.0")
        private BigDecimal deductions;
        public LocalDate getPeriodStart() { return periodStart; }
        public void setPeriodStart(LocalDate periodStart) { this.periodStart = periodStart; }
        public LocalDate getPeriodEnd() { return periodEnd; }
        public void setPeriodEnd(LocalDate periodEnd) { this.periodEnd = periodEnd; }
        public BigDecimal getGrossPay() { return grossPay; }
        public void setGrossPay(BigDecimal grossPay) { this.grossPay = grossPay; }
        public BigDecimal getDeductions() { return deductions; }
        public void setDeductions(BigDecimal deductions) { this.deductions = deductions; }
    }
}
