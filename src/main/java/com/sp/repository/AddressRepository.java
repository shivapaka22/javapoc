package com.sp.repository;

import com.sp.dto.Address;

import java.util.Optional;

import org.bson.Document;

import com.mongodb.client.MongoClient;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.Updates;

/** CRUD repository for employee-owned addresses in the addresses collection. */
public final class AddressRepository extends MongoPojoRepository<Address> {
    public AddressRepository(String connectionString, String databaseName) {
        super(connectionString, databaseName, "addresses");
    }

    public AddressRepository(MongoClient mongoClient, String databaseName) {
        super(mongoClient, databaseName, "addresses");
    }

    public void insertForEmployee(String employeeId, Address address) {
        String id = addressId(employeeId);
        if (findById(id).isPresent()) {
            throw new IllegalArgumentException("Address already exists for employee: " + employeeId);
        }
        insert(id, address);
    }

    public Optional<Address> findForEmployee(String employeeId) {
        return findById(addressId(employeeId));
    }

    public boolean updateForEmployee(String employeeId, Address address) {
        return update(addressId(employeeId), address);
    }

    public boolean deleteForEmployee(String employeeId) {
        return deleteById(addressId(employeeId));
    }

    @Override
    protected Document toDocument(String id, Address address, Document existing) {
        return new Document("_id", id)
                .append("employeeId", id.substring("A-".length()))
                .append("street", address.getStreet())
                .append("city", address.getCity())
                .append("state", address.getState())
                .append("postalCode", address.getPostalCode())
                .append("country", address.getCountry());
    }

    @Override
    protected Address fromDocument(Document document) {
        return new Address(document.getString("street"), document.getString("city"),
                document.getString("state"), document.getString("postalCode"), document.getString("country"));
    }

    @Override
    protected void afterWrite(String id, Address address, Document previous, Document current) {
        database.getCollection("employees").updateOne(
                Filters.eq("_id", current.getString("employeeId")), Updates.set("addressId", id));
    }

    @Override
    protected void beforeDelete(String id, Document document) {
        database.getCollection("employees").updateOne(
                Filters.eq("_id", document.getString("employeeId")), Updates.set("addressId", null));
    }

    private static String addressId(String employeeId) {
        if (employeeId == null || employeeId.trim().isEmpty()) {
            throw new IllegalArgumentException("employeeId is required");
        }
        return "A-" + employeeId;
    }
}
