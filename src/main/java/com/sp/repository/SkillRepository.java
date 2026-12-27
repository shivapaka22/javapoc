package com.sp.repository;

import com.sp.dto.Skill;

import java.util.Optional;

import org.bson.Document;

import com.mongodb.client.MongoClient;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.Updates;

/** CRUD repository for skills, keyed by employeeId and normalized skill name. */
public final class SkillRepository extends MongoPojoRepository<Skill> {
    public SkillRepository(String connectionString, String databaseName) {
        super(connectionString, databaseName, "skills");
    }

    public SkillRepository(MongoClient mongoClient, String databaseName) {
        super(mongoClient, databaseName, "skills");
    }

    public void insertForEmployee(String employeeId, Skill skill) {
        String id = skillId(employeeId, skill.getName());
        insert(id, skill, new Document("employeeId", employeeId));
    }

    public Optional<Skill> findForEmployee(String employeeId, String skillName) {
        return findById(skillId(employeeId, skillName));
    }

    public boolean updateForEmployee(String employeeId, Skill skill) {
        String id = skillId(employeeId, skill.getName());
        return update(id, skill, new Document("employeeId", employeeId));
    }

    public boolean deleteForEmployee(String employeeId, String skillName) {
        return deleteById(skillId(employeeId, skillName));
    }

    @Override
    protected Document toDocument(String id, Skill skill, Document existing) {
        return new Document("_id", id)
                .append("name", skill.getName())
                .append("proficiencyLevel", skill.getProficiencyLevel());
    }

    @Override
    protected Skill fromDocument(Document document) {
        return new Skill(document.getString("name"), document.getInteger("proficiencyLevel"));
    }

    @Override
    protected void afterWrite(String id, Skill skill, Document previous, Document current) {
        database.getCollection("employees").updateOne(
                Filters.eq("_id", current.getString("employeeId")), Updates.addToSet("skillIds", id));
    }

    @Override
    protected void beforeDelete(String id, Document document) {
        database.getCollection("employees").updateOne(
                Filters.eq("_id", document.getString("employeeId")), Updates.pull("skillIds", id));
    }

    private static String skillId(String employeeId, String skillName) {
        if (employeeId == null || employeeId.trim().isEmpty() || skillName == null || skillName.trim().isEmpty()) {
            throw new IllegalArgumentException("employeeId and skillName are required");
        }
        return employeeId + "-" + skillName.trim().toUpperCase().replaceAll("[^A-Z0-9]+", "-");
    }
}
