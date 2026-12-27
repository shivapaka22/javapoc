package com.sp.dto;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Person {
    private final String name;
    private final int age;
    private final String city;
    private final String department;
    private final double salary;
    private final boolean active;
    private final List<String> skills;

    public Person(String name, int age, String city, String department,
                  double salary, boolean active, List<String> skills) {
        this.name = name;
        this.age = age;
        this.city = city;
        this.department = department;
        this.salary = salary;
        this.active = active;
        this.skills = Collections.unmodifiableList(new ArrayList<>(skills));
    }

    public String getName()       { return name; }
    public int getAge()           { return age; }
    public String getCity()       { return city; }
    public String getDepartment() { return department; }
    public double getSalary()     { return salary; }
    public boolean isActive()     { return active; }
    public List<String> getSkills() { return skills; }

    @Override
    public String toString() {
        return name + " (" + age + ", " + city + ", " + department
                + ", $" + salary + ", active=" + active + ", skills=" + skills + ")";
    }
}
