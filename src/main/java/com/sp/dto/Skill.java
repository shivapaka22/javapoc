package com.sp.dto;

public class Skill {
    private final String name;
    private final int proficiencyLevel;

    public Skill(String name, int proficiencyLevel) {
        if (proficiencyLevel < 1 || proficiencyLevel > 5) {
            throw new IllegalArgumentException("Proficiency level must be from 1 to 5");
        }
        this.name = name;
        this.proficiencyLevel = proficiencyLevel;
    }

    public String getName() { return name; }
    public int getProficiencyLevel() { return proficiencyLevel; }

    @Override
    public String toString() {
        return name + " (level " + proficiencyLevel + ")";
    }
}
