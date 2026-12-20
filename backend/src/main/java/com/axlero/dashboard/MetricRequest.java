
package com.axlero.dashboard;

import java.util.List;

public record MetricRequest(
        Long datasetId,
        String operation,
        String field,
        String groupBy,
        List<MetricFilter> filters,
        String sortBy,
        String sortDirection,
        Integer page,
        Integer size) {

    public record MetricFilter(
            String field,
            String operator,
            String value) {
    }
}
