
package com.axlero.dashboard;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class MetricService {

    private final DatasetService datasetService;
    private final DatasetRowRepository datasetRowRepository;
    private final ObjectMapper objectMapper;

    public MetricService(
            DatasetService datasetService,
            DatasetRowRepository datasetRowRepository,
            ObjectMapper objectMapper) {

        this.datasetService = datasetService;
        this.datasetRowRepository = datasetRowRepository;
        this.objectMapper = objectMapper;
    }

    // Validate dataset field
    private void validateField(Dataset dataset, String field) {

        if (field == null || field.isBlank()) {
            throw new IllegalArgumentException(
                    "Field name cannot be empty");
        }

        try {
            List<String> columns = objectMapper.readValue(
                    dataset.getColumnsJson(),
                    new TypeReference<List<String>>() {
                    });

            if (!columns.contains(field)) {
                throw new IllegalArgumentException(
                        "Invalid field: " + field);
            }

        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException(
                    "Unable to validate dataset field", e);
        }
    }

    // Validate operation
    private void validateOperation(String operation) {

        if (operation == null || operation.isBlank()) {
            throw new IllegalArgumentException(
                    "Operation cannot be empty");
        }

        List<String> allowedOperations = List.of(
                "SUM", "AVG", "COUNT", "MIN", "MAX");

        if (!allowedOperations.contains(
                operation.toUpperCase(Locale.ROOT))) {

            throw new IllegalArgumentException(
                    "Unsupported operation: " + operation);
        }
    }

    // Validate groupBy field
    private void validateGroupBy(Dataset dataset, String groupBy) {

        if (groupBy == null || groupBy.isBlank()) {
            return;
        }

        validateField(dataset, groupBy);
    }

    // Convert numeric JSON values and numeric strings
    private BigDecimal parseNumericValue(
            JsonNode value, String field) {

        try {
            if (value.isNumber()) {
                return value.decimalValue();
            }

            if (value.isTextual()) {
                String text = value.asText().trim();

                if (text.isEmpty()) {
                    throw new NumberFormatException("Empty value");
                }

                return new BigDecimal(text);
            }

        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(
                    "Invalid numeric value in field: " + field);
        }

        throw new IllegalArgumentException(
                "Field must contain numeric values: " + field);
    }

    // Create a standard metric response
    private MetricResponse createResponse(
            Long datasetId,
            String operation,
            String field,
            String groupBy,
            Object value) {

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("value", value);

        List<Map<String, Object>> results = new ArrayList<>();
        results.add(result);

        return new MetricResponse(
                datasetId,
                operation,
                field,
                groupBy,
                results,
                0,
                10,
                1,
                1);
    }

    // GROUP BY calculation
    private MetricResponse calculateGroupedMetric(
            Long datasetId,
            String operation,
            String field,
            String groupBy,
            List<MetricRequest.MetricFilter> filters,
            String email) {

        Dataset dataset = datasetService.getDatasetById(
                datasetId, email);

        validateField(dataset, field);
        validateGroupBy(dataset, groupBy);

        List<DatasetRow> rows = datasetRowRepository.findByDataset_Id(datasetId);

        rows = rows.stream()
                .filter(row -> matchesFilters(
                        row.getRowData(), filters))
                .toList();

        // Organize rows into groups
        Map<String, List<JsonNode>> groups = new LinkedHashMap<>();

        for (DatasetRow row : rows) {

            JsonNode groupValue = row.getRowData().get(groupBy);

            String groupKey;

            if (groupValue == null || groupValue.isNull()) {
                groupKey = "(null)";
            } else {
                groupKey = groupValue.asText();
            }

            groups.computeIfAbsent(
                    groupKey,
                    key -> new ArrayList<>()).add(row.getRowData());
        }

        // Calculate the selected operation for each group
        List<Map<String, Object>> results = new ArrayList<>();

        for (Map.Entry<String, List<JsonNode>> entry : groups.entrySet()) {

            String groupName = entry.getKey();
            List<JsonNode> groupRows = entry.getValue();

            BigDecimal total = BigDecimal.ZERO;
            BigDecimal min = null;
            BigDecimal max = null;
            long count = 0;

            for (JsonNode rowData : groupRows) {

                JsonNode value = rowData.get(field);

                if (value == null || value.isNull()) {
                    continue;
                }

                if (operation.equals("COUNT")) {
                    count++;
                    continue;
                }

                BigDecimal number = parseNumericValue(value, field);

                total = total.add(number);

                if (min == null || number.compareTo(min) < 0) {
                    min = number;
                }

                if (max == null || number.compareTo(max) > 0) {
                    max = number;
                }

                count++;
            }

            Object calculatedValue;

            switch (operation) {

                case "SUM":
                    calculatedValue = total;
                    break;

                case "AVG":
                    calculatedValue = count == 0
                            ? BigDecimal.ZERO
                            : total.divide(
                                    BigDecimal.valueOf(count),
                                    2,
                                    RoundingMode.HALF_UP);
                    break;

                case "COUNT":
                    calculatedValue = count;
                    break;

                case "MIN":
                    calculatedValue = min;
                    break;

                case "MAX":
                    calculatedValue = max;
                    break;

                default:
                    throw new IllegalArgumentException(
                            "Unsupported operation: " + operation);
            }

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("group", groupName);
            result.put("value", calculatedValue);

            results.add(result);
        }

        return new MetricResponse(
                datasetId,
                operation,
                field,
                groupBy,
                results,
                0,
                10,
                results.size(),
                (int) Math.ceil(results.size() / 10.0));
    }

    // Common metric execution method
    public MetricResponse calculateMetric(
            MetricRequest request, String email) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Metric request cannot be empty");
        }

        validateOperation(request.operation());

        Dataset dataset = datasetService.getDatasetById(
                request.datasetId(), email);

        validateField(dataset, request.field());
        validateGroupBy(dataset, request.groupBy());
        validateFilters(dataset, request.filters());

        // Validate sorting parameters
        validateSorting(
                request.sortBy(),
                request.sortDirection());

        if ("group".equalsIgnoreCase(request.sortBy())
                && (request.groupBy() == null
                        || request.groupBy().isBlank())) {

            throw new IllegalArgumentException(
                    "Sorting by group requires groupBy");
        }

        String operation = request.operation().toUpperCase(Locale.ROOT);

        MetricResponse response;

        // Execute grouped or non-grouped calculation
        if (request.groupBy() != null
                && !request.groupBy().isBlank()) {

            response = calculateGroupedMetric(
                    request.datasetId(),
                    operation,
                    request.field(),
                    request.groupBy(),
                    request.filters(),
                    email);

        } else {

            response = calculateFilteredMetric(
                    request.datasetId(),
                    operation,
                    request.field(),
                    request.filters(),
                    email);
        }

        // Apply sorting to calculated results
        applySorting(
                response.results(),
                request.sortBy(),
                request.sortDirection());

        // Apply pagination
        return applyPagination(
                response,
                request.page(),
                request.size());
    }

    // Validate filters

    private void validateFilters(
            Dataset dataset,
            List<MetricRequest.MetricFilter> filters) {

        if (filters == null || filters.isEmpty()) {
            return;
        }

        List<String> allowedOperators = List.of(
                "EQUALS",
                "NOT_EQUALS",
                "GREATER_THAN",
                "LESS_THAN",
                "GREATER_THAN_OR_EQUAL",
                "LESS_THAN_OR_EQUAL",
                "CONTAINS");

        for (MetricRequest.MetricFilter filter : filters) {

            if (filter == null) {
                throw new IllegalArgumentException(
                        "Filter cannot be empty");
            }

            // Validate field
            if (filter.field() == null || filter.field().isBlank()) {
                throw new IllegalArgumentException(
                        "Filter field cannot be empty");
            }

            validateField(dataset, filter.field());

            // Validate operator
            if (filter.operator() == null
                    || filter.operator().isBlank()) {

                throw new IllegalArgumentException(
                        "Filter operator cannot be empty");
            }

            if (!allowedOperators.contains(
                    filter.operator().toUpperCase(Locale.ROOT))) {

                throw new IllegalArgumentException(
                        "Unsupported filter operator: "
                                + filter.operator());
            }

            // Validate value
            if (filter.value() == null) {
                throw new IllegalArgumentException(
                        "Filter value cannot be null");
            }

            if (filter.value().isBlank()) {
                throw new IllegalArgumentException(
                        "Filter value cannot be empty");
            }
        }
    }

    // Check whether a row matches all filters
    private boolean matchesFilters(
            JsonNode rowData,
            List<MetricRequest.MetricFilter> filters) {

        if (filters == null || filters.isEmpty()) {
            return true;
        }

        for (MetricRequest.MetricFilter filter : filters) {

            JsonNode actualValue = rowData.get(filter.field());

            if (actualValue == null || actualValue.isNull()) {

                if (filter.operator().equalsIgnoreCase("NOT_EQUALS")) {
                    continue;
                }

                return false;
            }

            String actual = actualValue.asText();
            String expected = filter.value();

            boolean matches;

            switch (filter.operator().toUpperCase(Locale.ROOT)) {

                case "EQUALS":
                    matches = actual.equalsIgnoreCase(expected);
                    break;

                case "NOT_EQUALS":
                    matches = !actual.equalsIgnoreCase(expected);
                    break;

                case "CONTAINS":
                    matches = actual.toLowerCase(Locale.ROOT)
                            .contains(
                                    expected.toLowerCase(Locale.ROOT));
                    break;

                case "GREATER_THAN":
                    matches = compareValues(actual, expected) > 0;
                    break;

                case "LESS_THAN":
                    matches = compareValues(actual, expected) < 0;
                    break;

                case "GREATER_THAN_OR_EQUAL":
                    matches = compareValues(actual, expected) >= 0;
                    break;

                case "LESS_THAN_OR_EQUAL":
                    matches = compareValues(actual, expected) <= 0;
                    break;

                default:
                    throw new IllegalArgumentException(
                            "Unsupported filter operator");
            }

            if (!matches) {
                return false;
            }
        }

        return true;
    }

    // Compare numeric values when possible, otherwise compare text
    private int compareValues(String actual, String expected) {

        try {
            return new BigDecimal(actual.trim())
                    .compareTo(new BigDecimal(expected.trim()));

        } catch (NumberFormatException e) {
            return actual.compareToIgnoreCase(expected);
        }
    }

    // Calculate a non-grouped metric after filtering
    private MetricResponse calculateFilteredMetric(
            Long datasetId,
            String operation,
            String field,
            List<MetricRequest.MetricFilter> filters,
            String email) {

        List<DatasetRow> rows = datasetRowRepository.findByDataset_Id(datasetId);

        rows = rows.stream()
                .filter(row -> matchesFilters(
                        row.getRowData(), filters))
                .toList();

        BigDecimal total = BigDecimal.ZERO;
        BigDecimal min = null;
        BigDecimal max = null;
        long count = 0;

        for (DatasetRow row : rows) {

            JsonNode value = row.getRowData().get(field);

            if (value == null || value.isNull()) {
                continue;
            }

            if (operation.equals("COUNT")) {
                count++;
                continue;
            }

            BigDecimal number = parseNumericValue(value, field);

            total = total.add(number);

            if (min == null || number.compareTo(min) < 0) {
                min = number;
            }

            if (max == null || number.compareTo(max) > 0) {
                max = number;
            }

            count++;
        }

        Object calculatedValue;

        switch (operation) {

            case "SUM":
                calculatedValue = total;
                break;

            case "AVG":
                calculatedValue = count == 0
                        ? BigDecimal.ZERO
                        : total.divide(
                                BigDecimal.valueOf(count),
                                2,
                                RoundingMode.HALF_UP);
                break;

            case "COUNT":
                calculatedValue = count;
                break;

            case "MIN":
                calculatedValue = min;
                break;

            case "MAX":
                calculatedValue = max;
                break;

            default:
                throw new IllegalArgumentException(
                        "Unsupported operation: " + operation);
        }

        return createResponse(
                datasetId,
                operation,
                field,
                null,
                calculatedValue);
    }

    // Validate sorting
    private void validateSorting(
            String sortBy,
            String sortDirection) {

        if (sortBy == null || sortBy.isBlank()) {
            return;
        }

        if (!sortBy.equalsIgnoreCase("value")
                && !sortBy.equalsIgnoreCase("group")) {

            throw new IllegalArgumentException(
                    "Invalid sortBy. Use value or group");
        }

        if (sortDirection == null
                || (!sortDirection.equalsIgnoreCase("ASC")
                        && !sortDirection.equalsIgnoreCase("DESC"))) {

            throw new IllegalArgumentException(
                    "Sort direction must be ASC or DESC");
        }
    }

    // Apply sorting to metric results
    private void applySorting(
            List<Map<String, Object>> results,
            String sortBy,
            String sortDirection) {

        if (sortBy == null || sortBy.isBlank()) {
            return;
        }

        boolean ascending = sortDirection.equalsIgnoreCase("ASC");

        String sortField = sortBy.toLowerCase(Locale.ROOT);

        results.sort((first, second) -> {

            Object firstValue = first.get(sortField);
            Object secondValue = second.get(sortField);

            int comparison;

            if (firstValue == null && secondValue == null) {
                comparison = 0;

            } else if (firstValue == null) {
                comparison = -1;

            } else if (secondValue == null) {
                comparison = 1;

            } else if (firstValue instanceof Number
                    && secondValue instanceof Number) {

                comparison = new BigDecimal(firstValue.toString())
                        .compareTo(
                                new BigDecimal(secondValue.toString()));

            } else {

                comparison = firstValue.toString()
                        .compareToIgnoreCase(secondValue.toString());
            }

            return ascending ? comparison : -comparison;
        });
    }

    // Apply pagination
    private MetricResponse applyPagination(
            MetricResponse response,
            Integer requestedPage,
            Integer requestedSize) {

        int page = requestedPage == null ? 0 : requestedPage;
        int size = requestedSize == null ? 10 : requestedSize;

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page cannot be negative");
        }

        if (size <= 0 || size > 1000) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 1000");
        }

        List<Map<String, Object>> allResults = response.results();

        long totalResults = allResults.size();

        int totalPages = (int) Math.ceil(
                (double) totalResults / size);

        long startIndex = (long) page * size;

        int start = (int) Math.min(
                startIndex, allResults.size());

        int end = (int) Math.min(
                (long) start + size, allResults.size());

        List<Map<String, Object>> pageResults = new ArrayList<>(
                allResults.subList(start, end));

        return new MetricResponse(
                response.datasetId(),
                response.operation(),
                response.field(),
                response.groupBy(),
                pageResults,
                page,
                size,
                totalResults,
                totalPages);
    }
}
