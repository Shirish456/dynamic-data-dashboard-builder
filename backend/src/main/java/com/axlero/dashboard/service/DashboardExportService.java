
package com.axlero.dashboard.service;

import com.axlero.dashboard.Dataset;
import com.axlero.dashboard.DatasetService;
import com.axlero.dashboard.entity.WidgetConfig;
import com.axlero.dashboard.exception.ResourceNotFoundException;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class DashboardExportService {

    private final DashboardService dashboardService;
    private final WidgetConfigService widgetConfigService;
    private final DatasetService datasetService;
    private final ObjectMapper objectMapper;

    public DashboardExportService(
            DashboardService dashboardService,
            WidgetConfigService widgetConfigService,
            DatasetService datasetService,
            ObjectMapper objectMapper) {

        this.dashboardService = dashboardService;
        this.widgetConfigService = widgetConfigService;
        this.datasetService = datasetService;
        this.objectMapper = objectMapper;
    }

    private List<Map<String, Object>> getWidgetData(
            WidgetConfig widget,
            String ownerEmail) {

        Map<String, Object> config = widget.getConfiguration();

        if (config == null) {
            return Collections.emptyList();
        }

        Object datasetIdValue = config.get("datasetId");

        // Raw dataset widget
        if (datasetIdValue != null) {

            Long datasetId;

            try {
                datasetId = Long.valueOf(datasetIdValue.toString());
            } catch (NumberFormatException ex) {
                throw new IllegalArgumentException(
                        "Invalid dataset ID in widget: " + widget.getTitle());
            }

            Dataset dataset = datasetService.getDatasetById(
                    datasetId, ownerEmail);

            try {
                if (dataset.getDataJson() == null ||
                        dataset.getDataJson().isBlank()) {
                    return Collections.emptyList();
                }

                return objectMapper.readValue(
                        dataset.getDataJson(),
                        new TypeReference<List<Map<String, Object>>>() {
                        });

            } catch (IOException ex) {
                throw new IllegalArgumentException(
                        "Unable to read dataset for widget: "
                                + widget.getTitle(),
                        ex);
            }
        }

        // Metric widget: use its saved calculated data
        Object savedData = config.get("data");

        if (savedData instanceof List<?>) {

            List<Map<String, Object>> result = new ArrayList<>();

            for (Object row : (List<?>) savedData) {
                if (row instanceof Map<?, ?>) {
                    Map<String, Object> converted = new LinkedHashMap<>();

                    ((Map<?, ?>) row).forEach((key, value) -> converted.put(String.valueOf(key), value));

                    result.add(converted);
                }
            }

            return result;
        }

        return Collections.emptyList();
    }

    @Transactional(readOnly = true)
    public byte[] exportCsv(Long dashboardId, String ownerEmail) {

        // Ownership validation
        dashboardService.getDashboardById(dashboardId, ownerEmail);

        List<WidgetConfig> widgets = widgetConfigService.getWidgetsByDashboard(
                dashboardId, ownerEmail);

        StringBuilder csv = new StringBuilder();

        // UTF-8 BOM for Excel compatibility
        csv.append('\uFEFF');

        csv.append("Widget Title,Chart Type,Row Number,Data\n");

        for (WidgetConfig widget : widgets) {

            List<Map<String, Object>> rows = getWidgetData(widget, ownerEmail);

            if (rows.isEmpty()) {
                csv.append(csvEscape(widget.getTitle()))
                        .append(",")
                        .append(csvEscape(widget.getChartType()))
                        .append(",")
                        .append("0,")
                        .append("\"No data available\"")
                        .append("\n");

                continue;
            }

            int rowNumber = 1;

            for (Map<String, Object> row : rows) {

                String json;

                try {
                    json = objectMapper.writeValueAsString(row);
                } catch (IOException ex) {
                    throw new IllegalArgumentException(
                            "Unable to convert widget data to CSV", ex);
                }

                csv.append(csvEscape(widget.getTitle()))
                        .append(",")
                        .append(csvEscape(widget.getChartType()))
                        .append(",")
                        .append(rowNumber++)
                        .append(",")
                        .append(csvEscape(json))
                        .append("\n");
            }
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] exportExcel(Long dashboardId, String ownerEmail) {

        // Ownership validation
        dashboardService.getDashboardById(dashboardId, ownerEmail);

        List<WidgetConfig> widgets = widgetConfigService.getWidgetsByDashboard(
                dashboardId, ownerEmail);

        try (Workbook workbook = new XSSFWorkbook();
                ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {

            // Dashboard information sheet
            Sheet infoSheet = workbook.createSheet("Dashboard Info");

            Row header = infoSheet.createRow(0);
            header.createCell(0).setCellValue("Widget Title");
            header.createCell(1).setCellValue("Chart Type");
            header.createCell(2).setCellValue("Widget Position");

            int infoRowNumber = 1;

            for (WidgetConfig widget : widgets) {

                Row row = infoSheet.createRow(infoRowNumber++);

                row.createCell(0).setCellValue(widget.getTitle());
                row.createCell(1).setCellValue(widget.getChartType());
                row.createCell(2).setCellValue(widget.getPosition());
            }

            for (int i = 0; i < 3; i++) {
                infoSheet.autoSizeColumn(i);
            }

            // Individual sheet for each widget
            Set<String> usedSheetNames = new HashSet<>();

            for (WidgetConfig widget : widgets) {

                String sheetName = createUniqueSheetName(
                        widget.getTitle(), usedSheetNames);

                Sheet sheet = workbook.createSheet(sheetName);

                List<Map<String, Object>> rows = getWidgetData(widget, ownerEmail);

                if (rows.isEmpty()) {
                    sheet.createRow(0)
                            .createCell(0)
                            .setCellValue("No data available");

                    continue;
                }

                // Collect columns in their original order
                Set<String> columns = new LinkedHashSet<>();

                for (Map<String, Object> dataRow : rows) {
                    columns.addAll(dataRow.keySet());
                }

                List<String> columnList = new ArrayList<>(columns);

                // Header row
                Row headerRow = sheet.createRow(0);

                for (int i = 0; i < columnList.size(); i++) {
                    headerRow.createCell(i)
                            .setCellValue(columnList.get(i));
                }

                // Data rows
                for (int rowIndex = 0; rowIndex < rows.size(); rowIndex++) {

                    Row excelRow = sheet.createRow(rowIndex + 1);

                    Map<String, Object> dataRow = rows.get(rowIndex);

                    for (int colIndex = 0; colIndex < columnList.size(); colIndex++) {

                        Object value = dataRow.get(
                                columnList.get(colIndex));

                        Cell cell = excelRow.createCell(colIndex);

                        if (value == null) {
                            cell.setBlank();
                        } else if (value instanceof Number) {
                            cell.setCellValue(
                                    ((Number) value).doubleValue());
                        } else if (value instanceof Boolean) {
                            cell.setCellValue((Boolean) value);
                        } else {
                            cell.setCellValue(value.toString());
                        }
                    }
                }

                for (int i = 0; i < columnList.size(); i++) {
                    sheet.autoSizeColumn(i);
                }
            }

            workbook.write(outputStream);

            return outputStream.toByteArray();

        } catch (IOException ex) {
            throw new IllegalStateException(
                    "Unable to generate Excel export", ex);
        }
    }

    private String csvEscape(String value) {

        if (value == null) {
            return "\"\"";
        }

        return "\"" + value.replace("\"", "\"\"") + "\"";
    }

    private String createUniqueSheetName(
            String title,
            Set<String> usedNames) {

        String baseName = title == null ? "Widget" : title;

        baseName = baseName.replaceAll("[\\\\/*?:\\[\\]]", "_")
                .trim();

        if (baseName.isEmpty()) {
            baseName = "Widget";
        }

        baseName = baseName.substring(
                0, Math.min(baseName.length(), 25));

        String candidate = baseName;
        int counter = 1;

        while (!usedNames.add(candidate.toLowerCase(Locale.ROOT))) {

            String suffix = "_" + counter++;

            candidate = baseName.substring(
                    0, Math.min(baseName.length(), 31 - suffix.length()))
                    + suffix;
        }

        return candidate;
    }
}
