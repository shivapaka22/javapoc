package com.sp.dto;

import org.springframework.data.annotation.PersistenceConstructor;

public class Skill {
    private final String name;
    private final int proficiencyLevel;

    @PersistenceConstructor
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
