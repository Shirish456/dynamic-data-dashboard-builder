
package com.axlero.dashboard;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

@ExtendWith(MockitoExtension.class)
class MetricServiceTest {

    @Mock
    private DatasetService datasetService;

    @Mock
    private DatasetRowRepository datasetRowRepository;

    private MetricService metricService;
    private final ObjectMapper mapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        metricService = new MetricService(
                datasetService,
                datasetRowRepository,
                mapper);
    }

    private Dataset createDataset() {
        Dataset dataset = new Dataset();
        dataset.setColumnsJson("[\"Sales\", \"Product\"]");
        return dataset;
    }

    private DatasetRow createRow(String json) throws Exception {
        DatasetRow row = new DatasetRow();
        row.setRowData(mapper.readTree(json));
        return row;
    }

    private void mockDataset() {
        when(datasetService.getDatasetById(7L, "test@gmail.com"))
                .thenReturn(createDataset());
    }

    @Test
    void shouldRejectUnsupportedOperation() {

        MetricRequest request = new MetricRequest(
                7L, "MULTIPLY", "Sales", null,
                List.of(), null, null, 0, 10);

        assertThrows(
                IllegalArgumentException.class,
                () -> metricService.calculateMetric(
                        request, "test@gmail.com"));

        verifyNoInteractions(datasetService);
    }

    @Test
    void shouldCalculateSumCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"15000\",\"Product\":\"Tablet\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", null,
                List.of(), null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(
                0,
                new BigDecimal("85000").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    @Test
    void shouldCalculateAverageCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\"}"),
                        createRow("{\"Sales\":\"20000\"}"),
                        createRow("{\"Sales\":\"15000\"}")));

        MetricRequest request = new MetricRequest(
                7L, "AVG", "Sales", null,
                List.of(), null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(
                0,
                new BigDecimal("28333.33").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    @Test
    void shouldCalculateCountCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\"}"),
                        createRow("{\"Sales\":\"20000\"}"),
                        createRow("{\"Sales\":\"15000\"}")));

        MetricRequest request = new MetricRequest(
                7L, "COUNT", "Sales", null,
                List.of(), null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(
                3L,
                ((Number) response.results().get(0).get("value"))
                        .longValue());
    }

    @Test
    void shouldCalculateMinCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\"}"),
                        createRow("{\"Sales\":\"20000\"}"),
                        createRow("{\"Sales\":\"15000\"}")));

        MetricRequest request = new MetricRequest(
                7L, "MIN", "Sales", null,
                List.of(), null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(
                0,
                new BigDecimal("15000").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    @Test
    void shouldCalculateMaxCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\"}"),
                        createRow("{\"Sales\":\"20000\"}"),
                        createRow("{\"Sales\":\"15000\"}")));

        MetricRequest request = new MetricRequest(
                7L, "MAX", "Sales", null,
                List.of(), null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(
                0,
                new BigDecimal("50000").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    @Test
    void shouldCalculateGroupedSumCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"15000\",\"Product\":\"Tablet\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", "Product",
                List.of(), null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(3, response.results().size());
        assertEquals("Laptop", response.results().get(0).get("group"));

        assertEquals(
                0,
                new BigDecimal("50000").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    @Test
    void shouldCalculateSumWithFiltersCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", null,
                List.of(new MetricRequest.MetricFilter(
                        "Product", "EQUALS", "Laptop")),
                null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(
                0,
                new BigDecimal("50000").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    @Test
    void shouldSortAndPaginateResultsCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"15000\",\"Product\":\"Tablet\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", "Product",
                List.of(), "value", "DESC", 0, 2);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(2, response.results().size());
        assertEquals(3, response.totalResults());
        assertEquals(2, response.totalPages());

        assertEquals("Laptop", response.results().get(0).get("group"));
        assertEquals("Mobile", response.results().get(1).get("group"));
    }

    // NEW TEST 10: NOT_EQUALS should include null fields
    @Test
    void shouldIncludeNullValuesForNotEqualsFilter() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"100\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"200\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"300\",\"Product\":null}"),
                        createRow("{\"Sales\":\"400\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", null,
                List.of(new MetricRequest.MetricFilter(
                        "Product", "NOT_EQUALS", "Mobile")),
                null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        // Laptop + null + missing Product = 100 + 300 + 400
        assertEquals(
                0,
                new BigDecimal("800").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    // NEW TEST 11: EQUALS should exclude null fields
    @Test
    void shouldExcludeNullValuesForEqualsFilter() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"100\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"200\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"300\",\"Product\":null}"),
                        createRow("{\"Sales\":\"400\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", null,
                List.of(new MetricRequest.MetricFilter(
                        "Product", "EQUALS", "Laptop")),
                null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals(
                0,
                new BigDecimal("100").compareTo(
                        new BigDecimal(response.results().get(0)
                                .get("value").toString())));
    }

    @Test
    void shouldRejectEmptyFilterField() {

        mockDataset();

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", null,
                List.of(new MetricRequest.MetricFilter(
                        "", "EQUALS", "Laptop")),
                null, null, 0, 10);

        assertThrows(
                IllegalArgumentException.class,
                () -> metricService.calculateMetric(
                        request, "test@gmail.com"));

        verify(datasetRowRepository, never())
                .findByDataset_Id(anyLong());
    }

    @Test
    void shouldRejectEmptyFilterOperator() {

        mockDataset();

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", null,
                List.of(new MetricRequest.MetricFilter(
                        "Product", "", "Laptop")),
                null, null, 0, 10);

        assertThrows(
                IllegalArgumentException.class,
                () -> metricService.calculateMetric(
                        request, "test@gmail.com"));

        verify(datasetRowRepository, never())
                .findByDataset_Id(anyLong());
    }

    @Test
    void shouldRejectEmptyFilterValue() {

        mockDataset();

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", null,
                List.of(new MetricRequest.MetricFilter(
                        "Product", "EQUALS", "  ")),
                null, null, 0, 10);

        assertThrows(
                IllegalArgumentException.class,
                () -> metricService.calculateMetric(
                        request, "test@gmail.com"));

        verify(datasetRowRepository, never())
                .findByDataset_Id(anyLong());
    }

    @Test
    void shouldSupportUppercaseSortByValue() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"15000\",\"Product\":\"Tablet\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", "Product",
                List.of(), "VALUE", "ASC", 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertEquals("Tablet", response.results().get(0).get("group"));
        assertEquals("Mobile", response.results().get(1).get("group"));
        assertEquals("Laptop", response.results().get(2).get("group"));
    }

    @Test
    void shouldReturnEmptyResultsForPageBeyondLastPage() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"15000\",\"Product\":\"Tablet\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", "Product",
                List.of(), "value", "ASC", 5, 2);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertTrue(response.results().isEmpty());
        assertEquals(3, response.totalResults());
        assertEquals(2, response.totalPages());
        assertEquals(5, response.page());
    }

    @Test
    void shouldHandleEmptyGroupedResultsCorrectly() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", "Product",
                List.of(new MetricRequest.MetricFilter(
                        "Product", "EQUALS", "Camera")),
                null, null, 0, 10);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertTrue(response.results().isEmpty());
        assertEquals(0, response.totalResults());
        assertEquals(0, response.totalPages());
    }

    @Test
    void shouldHandleMaximumPageNumberWithoutOverflow() throws Exception {

        mockDataset();

        when(datasetRowRepository.findByDataset_Id(7L))
                .thenReturn(List.of(
                        createRow("{\"Sales\":\"50000\",\"Product\":\"Laptop\"}"),
                        createRow("{\"Sales\":\"20000\",\"Product\":\"Mobile\"}"),
                        createRow("{\"Sales\":\"15000\",\"Product\":\"Tablet\"}")));

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", "Product",
                List.of(), null, null, Integer.MAX_VALUE, 1000);

        MetricResponse response = metricService.calculateMetric(request, "test@gmail.com");

        assertTrue(response.results().isEmpty());
        assertEquals(3, response.totalResults());
        assertEquals(Integer.MAX_VALUE, response.page());
    }

    @Test
    void shouldRejectInvalidSortDirection() {

        mockDataset();

        MetricRequest request = new MetricRequest(
                7L, "SUM", "Sales", "Product",
                List.of(), "value", "RANDOM", 0, 10);

        assertThrows(
                IllegalArgumentException.class,
                () -> metricService.calculateMetric(
                        request, "test@gmail.com"));

        verify(datasetRowRepository, never())
                .findByDataset_Id(anyLong());
    }

}
