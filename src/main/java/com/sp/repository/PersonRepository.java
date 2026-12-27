package com.sp.repository;

import com.sp.dto.Person;

import java.util.List;

import org.bson.Document;

import com.mongodb.client.MongoClient;

/** CRUD repository for the independent Person POJO, keyed by caller-supplied personId. */
public final class PersonRepository extends MongoPojoRepository<Person> {
    public PersonRepository(String connectionString, String databaseName) {
        super(connectionString, databaseName, "people");
    }

    public PersonRepository(MongoClient mongoClient, String databaseName) {
        super(mongoClient, databaseName, "people");
    }

    public void insertPerson(String personId, Person person) {
        insert(personId, person);
    }

    public boolean updatePerson(String personId, Person person) {
        return update(personId, person);
    }

    public boolean deletePerson(String personId) {
        return deleteById(personId);
    }

    @Override
    protected Document toDocument(String id, Person person, Document existing) {
        return new Document("_id", id)
                .append("name", person.getName())
                .append("age", person.getAge())
                .append("city", person.getCity())
                .append("department", person.getDepartment())
                .append("salary", person.getSalary())
                .append("active", person.isActive())
                .append("skills", person.getSkills());
    }

    @Override
    protected Person fromDocument(Document document) {
        List<String> personSkills = document.getList("skills", String.class);
        return new Person(document.getString("name"), document.getInteger("age"),
                document.getString("city"), document.getString("department"),
                document.getDouble("salary"), Boolean.TRUE.equals(document.getBoolean("active")),
                personSkills == null ? java.util.Collections.<String>emptyList() : personSkills);
    }
}
