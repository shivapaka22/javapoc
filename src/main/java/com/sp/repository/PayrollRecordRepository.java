package com.sp.repository;

import com.sp.dto.PayrollRecord;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import org.bson.Document;
import org.bson.types.Decimal128;

import com.mongodb.client.MongoClient;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.Updates;

/** CRUD repository for payroll records, keyed by employeeId and periodStart month. */
public final class PayrollRecordRepository extends MongoPojoRepository<PayrollRecord> {
    public PayrollRecordRepository(String connectionString, String databaseName) {
        super(connectionString, databaseName, "payrollRecords");
    }

    public PayrollRecordRepository(MongoClient mongoClient, String databaseName) {
        super(mongoClient, databaseName, "payrollRecords");
    }

    public void insertForEmployee(String employeeId, PayrollRecord record) {
        String id = recordId(employeeId, record.getPeriodStart());
        insert(id, record, new Document("employeeId", employeeId));
    }

    public Optional<PayrollRecord> findForEmployee(String employeeId, LocalDate periodStart) {
        return findById(recordId(employeeId, periodStart));
    }

    public boolean updateForEmployee(String employeeId, PayrollRecord record) {
        String id = recordId(employeeId, record.getPeriodStart());
        return update(id, record, new Document("employeeId", employeeId));
    }

    public boolean deleteForEmployee(String employeeId, LocalDate periodStart) {
        return deleteById(recordId(employeeId, periodStart));
    }

    @Override
    protected Document toDocument(String id, PayrollRecord record, Document existing) {
        return new Document("_id", id)
                .append("periodStart", dateString(record.getPeriodStart()))
                .append("periodEnd", dateString(record.getPeriodEnd()))
                .append("grossPay", new Decimal128(record.getGrossPay()))
                .append("deductions", new Decimal128(record.getDeductions()));
    }

    @Override
    protected PayrollRecord fromDocument(Document document) {
        return new PayrollRecord(parseDate(document.getString("periodStart")),
                parseDate(document.getString("periodEnd")), decimalValue(document.get("grossPay")),
                decimalValue(document.get("deductions")));
    }

    @Override
    protected void afterWrite(String id, PayrollRecord record, Document previous, Document current) {
        database.getCollection("employees").updateOne(
                Filters.eq("_id", current.getString("employeeId")), Updates.addToSet("payrollRecordIds", id));
    }

    @Override
    protected void beforeDelete(String id, Document document) {
        database.getCollection("employees").updateOne(
                Filters.eq("_id", document.getString("employeeId")), Updates.pull("payrollRecordIds", id));
    }

    private static String recordId(String employeeId, LocalDate periodStart) {
        if (employeeId == null || employeeId.trim().isEmpty() || periodStart == null) {
            throw new IllegalArgumentException("employeeId and periodStart are required");
        }
        return employeeId + "-" + periodStart.toString().substring(0, 7);
    }

    private static String dateString(LocalDate date) {
        return date == null ? null : date.toString();
    }

    private static LocalDate parseDate(String value) {
        return value == null ? null : LocalDate.parse(value);
    }

    private static BigDecimal decimalValue(Object value) {
        if (value instanceof Decimal128) {
            return ((Decimal128) value).bigDecimalValue();
        }
        if (value instanceof BigDecimal) {
            return (BigDecimal) value;
        }
        if (value instanceof Number) {
            return BigDecimal.valueOf(((Number) value).doubleValue());
        }
        throw new IllegalStateException("Invalid payroll amount: " + value);
    }
}
