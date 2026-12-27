package com.sp.config;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.sp.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MongoConfiguration {
    @Bean(destroyMethod = "close")
    public MongoClient mongoClient(@Value("${app.mongodb.uri}") String connectionString) {
        return MongoClients.create(connectionString);
    }

    @Bean
    public EmployeeRepository employeeRepository(
            MongoClient mongoClient,
            @Value("${app.mongodb.database}") String databaseName) {
        return new EmployeeRepository(mongoClient, databaseName);
    }
}
