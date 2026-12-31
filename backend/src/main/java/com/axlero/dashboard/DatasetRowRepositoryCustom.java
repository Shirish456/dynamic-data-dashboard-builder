package com.axlero.dashboard;

import java.util.List;

import com.axlero.dashboard.MetricRequest.MetricFilter;

public interface DatasetRowRepositoryCustom {

    List<DatasetRow> findRowsByDatasetAndFilters(
            Long datasetId,
            List<MetricFilter> filters);
}