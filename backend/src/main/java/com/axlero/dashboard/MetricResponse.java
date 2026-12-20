
package com.axlero.dashboard;

import java.util.List;
import java.util.Map;

public record MetricResponse(
        Long datasetId,
        String operation,
        String field,
        String groupBy,
        List<Map<String, Object>> results,
        int page,
        int size,
        long totalResults,
        int totalPages) {
}
