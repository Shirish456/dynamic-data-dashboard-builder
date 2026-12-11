
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.WidgetConfig;
import com.axlero.dashboard.service.WidgetConfigService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/widgets")
public class WidgetConfigController {

    private final WidgetConfigService widgetConfigService;

    public WidgetConfigController(
            WidgetConfigService widgetConfigService) {
        this.widgetConfigService = widgetConfigService;
    }

    public record WidgetRequest(
            @NotBlank @Size(max = 150) String title,
            @NotBlank @Size(max = 50) String chartType,
            Map<String, Object> configuration,
            @NotNull Long dashboardId) {
    }

    public record WidgetResponse(
            Long id,
            String title,
            String chartType,
            Map<String, Object> configuration,
            Long dashboardId) {
    }

    @PostMapping
    public ResponseEntity<WidgetResponse> createWidget(
            @Valid @RequestBody WidgetRequest request) {

        WidgetConfig widget = widgetConfigService.createWidget(
                request.title(),
                request.chartType(),
                request.configuration(),
                request.dashboardId());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(widget));
    }

    @GetMapping("/dashboard/{dashboardId}")
    public ResponseEntity<List<WidgetResponse>> getWidgets(
            @PathVariable Long dashboardId) {

        List<WidgetResponse> widgets = widgetConfigService
                .getWidgetsByDashboard(dashboardId)
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(widgets);
    }

    private WidgetResponse toResponse(WidgetConfig widget) {
        return new WidgetResponse(
                widget.getId(),
                widget.getTitle(),
                widget.getChartType(),
                widget.getConfiguration(),
                widget.getDashboard().getId());
    }
}
