package com.sp.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.PersistenceConstructor;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("employees")
public class Employee {
    @Id
    private final String employeeId;
    private final String firstName;
    private final String lastName;
    private final LocalDate birthDate;
    private final Address address;
    private final Department department;
    private final String jobTitle;
    private final double salary;
    private final boolean active;
    private final List<Skill> skills;
    private final List<Project> projects;
    private final List<PayrollRecord> payrollRecords;
    private final LocalDate hireDate;

    @PersistenceConstructor
    public Employee(String employeeId, String firstName, String lastName, LocalDate birthDate,
                    Address address, Department department, String jobTitle,
                    double salary, boolean active, List<Skill> skills,
                    List<Project> projects, List<PayrollRecord> payrollRecords,
                    LocalDate hireDate) {
        this.employeeId = employeeId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.birthDate = birthDate;
        this.address = address;
        this.department = department;
        this.jobTitle = jobTitle;
        this.salary = salary;
        this.active = active;
        this.skills = Collections.unmodifiableList(new ArrayList<>(skills == null ? Collections.<Skill>emptyList() : skills));
        this.projects = Collections.unmodifiableList(new ArrayList<>(projects == null ? Collections.<Project>emptyList() : projects));
        this.payrollRecords = Collections.unmodifiableList(new ArrayList<>(payrollRecords == null ? Collections.<PayrollRecord>emptyList() : payrollRecords));
        this.hireDate = hireDate;
    }

    public String getEmployeeId() { return employeeId; }
    public String getFirstName()  { return firstName; }
    public String getLastName()   { return lastName; }
    public LocalDate getBirthDate() { return birthDate; }
    public Address getAddress()   { return address; }
    public Department getDepartment() { return department; }
    public String getJobTitle()   { return jobTitle; }
    public double getSalary()     { return salary; }
    public boolean isActive()     { return active; }
    public List<Skill> getSkills() { return skills; }
    public List<Project> getProjects() { return projects; }
    public List<PayrollRecord> getPayrollRecords() { return payrollRecords; }
    public LocalDate getHireDate() { return hireDate; }

    @Override
    public String toString() {
        return employeeId + ": " + firstName + " " + lastName + " (" + jobTitle + ", " + department
                + ", " + address + ", salary=$" + salary + ", active=" + active
                + ", skills=" + skills + ", projects=" + projects
                + ", payrollRecords=" + payrollRecords + ", hired=" + hireDate + ")";
    }
}
