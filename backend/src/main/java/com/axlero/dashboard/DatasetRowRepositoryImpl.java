
package com.axlero.dashboard;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;

import org.springframework.stereotype.Repository;

import com.axlero.dashboard.MetricRequest.MetricFilter;

@Repository
public class DatasetRowRepositoryImpl
        implements DatasetRowRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<DatasetRow> findRowsByDatasetAndFilters(
            Long datasetId,
            List<MetricFilter> filters) {

        CriteriaBuilder cb = entityManager.getCriteriaBuilder();

        CriteriaQuery<DatasetRow> query = cb.createQuery(DatasetRow.class);

        Root<DatasetRow> root = query.from(DatasetRow.class);

        List<Predicate> predicates = new ArrayList<>();

        // 1. Dataset-level filtering
        predicates.add(
                cb.equal(
                        root.get("dataset").get("id"),
                        datasetId));

        // 2. Dynamic JSONB filtering
        if (filters != null && !filters.isEmpty()) {

            for (MetricFilter filter : filters) {

                if (filter == null
                        || filter.field() == null
                        || filter.field().isBlank()
                        || filter.operator() == null
                        || filter.value() == null) {

                    throw new IllegalArgumentException(
                            "Filter field, operator and value are required.");
                }

                String field = filter.field();
                String expected = filter.value();

                String operator = filter.operator().toUpperCase(Locale.ROOT);

                // Extract JSONB field as text
                Expression<String> fieldValue = cb.function(
                        "jsonb_extract_path_text",
                        String.class,
                        root.get("rowData"),
                        cb.literal(field));

                switch (operator) {

                    case "EQUALS":

                        predicates.add(
                                cb.equal(
                                        cb.lower(fieldValue),
                                        expected.toLowerCase(Locale.ROOT)));
                        break;

                    case "NOT_EQUALS":

                        predicates.add(
                                cb.or(
                                        cb.isNull(fieldValue),
                                        cb.notEqual(
                                                cb.lower(fieldValue),
                                                expected.toLowerCase(Locale.ROOT))));
                        break;

                    case "CONTAINS":

                        predicates.add(
                                cb.like(
                                        cb.lower(fieldValue),
                                        "%" + expected.toLowerCase(Locale.ROOT) + "%"));
                        break;

                    case "GREATER_THAN":
                    case "LESS_THAN":
                    case "GREATER_THAN_OR_EQUAL":
                    case "LESS_THAN_OR_EQUAL":

                        BigDecimal numericValue;

                        try {
                            numericValue = new BigDecimal(expected);
                        } catch (NumberFormatException exception) {
                            throw new IllegalArgumentException(
                                    "Numeric filter requires a valid number: "
                                            + expected);
                        }

                        Expression<BigDecimal> numericField = fieldValue.as(BigDecimal.class);

                        predicates.add(
                                cb.isNotNull(fieldValue));

                        switch (operator) {

                            case "GREATER_THAN":
                                predicates.add(
                                        cb.gt(numericField, numericValue));
                                break;

                            case "LESS_THAN":
                                predicates.add(
                                        cb.lt(numericField, numericValue));
                                break;

                            case "GREATER_THAN_OR_EQUAL":
                                predicates.add(
                                        cb.ge(numericField, numericValue));
                                break;

                            case "LESS_THAN_OR_EQUAL":
                                predicates.add(
                                        cb.le(numericField, numericValue));
                                break;
                        }
                        break;

                    default:
                        throw new IllegalArgumentException(
                                "Unsupported filter operator: " + operator);
                }
            }
        }

        // 3. Execute query
        query.select(root)
                .where(predicates.toArray(new Predicate[0]));

        TypedQuery<DatasetRow> typedQuery = entityManager.createQuery(query);

        return typedQuery.getResultList();
    }
}
