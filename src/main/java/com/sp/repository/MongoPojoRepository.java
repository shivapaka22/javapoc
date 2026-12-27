package com.sp.repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.bson.Document;
import org.bson.conversions.Bson;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.MongoDatabase;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.ReplaceOptions;

/** Shared CRUD mechanics for the MongoDB repositories in this package. */
public abstract class MongoPojoRepository<T> implements AutoCloseable {
    protected final MongoDatabase database;
    protected final MongoCollection<Document> collection;
    private final MongoClient mongoClient;
    private final boolean ownsClient;

    protected MongoPojoRepository(String connectionString, String databaseName, String collectionName) {
        this(MongoClients.create(connectionString), databaseName, collectionName, true);
    }

    protected MongoPojoRepository(MongoClient mongoClient, String databaseName, String collectionName) {
        this(mongoClient, databaseName, collectionName, false);
    }

    private MongoPojoRepository(MongoClient mongoClient, String databaseName, String collectionName, boolean ownsClient) {
        if (mongoClient == null || databaseName == null || databaseName.trim().isEmpty()) {
            throw new IllegalArgumentException("MongoClient and databaseName are required");
        }
        this.mongoClient = mongoClient;
        this.database = mongoClient.getDatabase(databaseName);
        this.collection = database.getCollection(collectionName);
        this.ownsClient = ownsClient;
    }

    protected abstract Document toDocument(String id, T value, Document existing);
    protected abstract T fromDocument(Document document);

    protected boolean canDelete(String id, Document document) {
        return true;
    }

    protected void afterWrite(String id, T value, Document previous, Document current) {
        // Override when a repository maintains references in other collections.
    }

    protected void beforeDelete(String id, Document document) {
        // Override when a repository maintains references in other collections.
    }

    public final void insert(String id, T value) {
        insert(id, value, new Document());
    }

    protected final void insert(String id, T value, Document metadata) {
        requireId(id);
        requireValue(value);
        if (collection.find(Filters.eq("_id", id)).first() != null) {
            throw new IllegalArgumentException("Record already exists: " + id);
        }
        Document document = toDocument(id, value, null);
        document.putAll(metadata);
        document.put("_id", id);
        collection.insertOne(document);
        afterWrite(id, value, null, document);
    }

    public final Optional<T> findById(String id) {
        requireId(id);
        Document document = collection.find(Filters.eq("_id", id)).first();
        return document == null ? Optional.<T>empty() : Optional.of(fromDocument(document));
    }

    public final List<T> findAll() {
        List<T> results = new ArrayList<T>();
        for (Document document : collection.find()) {
            results.add(fromDocument(document));
        }
        return results;
    }

    public final boolean update(String id, T value) {
        return update(id, value, new Document());
    }

    protected final boolean update(String id, T value, Document metadata) {
        requireId(id);
        requireValue(value);
        Document previous = collection.find(Filters.eq("_id", id)).first();
        if (previous == null) {
            return false;
        }
        Document replacement = toDocument(id, value, previous);
        replacement.putAll(metadata);
        replacement.put("_id", id);
        collection.replaceOne(Filters.eq("_id", id), replacement, new ReplaceOptions());
        afterWrite(id, value, previous, replacement);
        return true;
    }

    public final boolean deleteById(String id) {
        requireId(id);
        Document document = collection.find(Filters.eq("_id", id)).first();
        if (document == null || !canDelete(id, document)) {
            return false;
        }
        beforeDelete(id, document);
        collection.deleteOne(Filters.eq("_id", id));
        return true;
    }

    protected final boolean exists(String collectionName, Bson filter) {
        return database.getCollection(collectionName).countDocuments(filter) > 0;
    }

    protected final void requireId(String id) {
        if (id == null || id.trim().isEmpty()) {
            throw new IllegalArgumentException("Record id is required");
        }
    }

    private static void requireValue(Object value) {
        if (value == null) {
            throw new IllegalArgumentException("Record value is required");
        }
    }

    @Override
    public void close() {
        if (ownsClient) {
            mongoClient.close();
        }
    }
}
