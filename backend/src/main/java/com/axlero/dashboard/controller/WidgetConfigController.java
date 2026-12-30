
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.WidgetConfig;
import com.axlero.dashboard.service.WidgetConfigService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/widgets")
public class WidgetConfigController {

        private final WidgetConfigService widgetConfigService;

        public WidgetConfigController(WidgetConfigService widgetConfigService) {
                this.widgetConfigService = widgetConfigService;
        }

        public record WidgetRequest(
                        @NotBlank @Size(max = 150) String title,
                        @NotBlank @Size(max = 50) String chartType,
                        Map<String, Object> configuration,
                        @NotNull Long dashboardId) {
        }

        public record WidgetUpdateRequest(
                        @NotBlank @Size(max = 150) String title,
                        @NotBlank @Size(max = 50) String chartType,
                        Map<String, Object> configuration) {
        }

        public record ReorderWidgetsRequest(
                        @NotEmpty List<@NotNull Long> widgetIds) {
        }

        public record WidgetResponse(
                        Long id,
                        String title,
                        String chartType,
                        Map<String, Object> configuration,
                        Long dashboardId,
                        Integer position) {
        }

        // Create widget
        @PostMapping
        public ResponseEntity<WidgetResponse> createWidget(
                        @Valid @RequestBody WidgetRequest request,
                        Authentication authentication) {

                WidgetConfig widget = widgetConfigService.createWidget(
                                request.title(),
                                request.chartType(),
                                request.configuration(),
                                request.dashboardId(),
                                authentication.getName());

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(toResponse(widget));
        }

        // Get all widgets by dashboard ID
        @GetMapping("/dashboard/{dashboardId}")
        public ResponseEntity<List<WidgetResponse>> getWidgets(
                        @PathVariable Long dashboardId,
                        Authentication authentication) {

                List<WidgetResponse> widgets = widgetConfigService
                                .getWidgetsByDashboard(
                                                dashboardId,
                                                authentication.getName())
                                .stream()
                                .map(this::toResponse)
                                .toList();

                return ResponseEntity.ok(widgets);
        }

        // Reorder widgets within a dashboard
        @PutMapping("/dashboard/{dashboardId}/reorder")
        public ResponseEntity<List<WidgetResponse>> reorderWidgets(
                        @PathVariable Long dashboardId,
                        @Valid @RequestBody ReorderWidgetsRequest request,
                        Authentication authentication) {

                List<WidgetResponse> widgets = widgetConfigService
                                .reorderWidgets(
                                                dashboardId,
                                                request.widgetIds(),
                                                authentication.getName())
                                .stream()
                                .map(this::toResponse)
                                .toList();

                return ResponseEntity.ok(widgets);
        }

        // Get widget by ID
        @GetMapping("/{widgetId}")
        public ResponseEntity<WidgetResponse> getWidget(
                        @PathVariable Long widgetId,
                        Authentication authentication) {

                WidgetConfig widget = widgetConfigService.getWidgetById(
                                widgetId,
                                authentication.getName());

                return ResponseEntity.ok(toResponse(widget));
        }

        // Update widget
        @PutMapping("/{widgetId}")
        public ResponseEntity<WidgetResponse> updateWidget(
                        @PathVariable Long widgetId,
                        @Valid @RequestBody WidgetUpdateRequest request,
                        Authentication authentication) {

                WidgetConfig widget = widgetConfigService.updateWidget(
                                widgetId,
                                request.title(),
                                request.chartType(),
                                request.configuration(),
                                authentication.getName());

                return ResponseEntity.ok(toResponse(widget));
        }

        // Delete widget
        @DeleteMapping("/{widgetId}")
        public ResponseEntity<String> deleteWidget(
                        @PathVariable Long widgetId,
                        Authentication authentication) {

                widgetConfigService.deleteWidget(
                                widgetId,
                                authentication.getName());

                return ResponseEntity.ok("Widget deleted successfully");
        }

        // Convert entity to response
        private WidgetResponse toResponse(WidgetConfig widget) {
                return new WidgetResponse(
                                widget.getId(),
                                widget.getTitle(),
                                widget.getChartType(),
                                widget.getConfiguration(),
                                widget.getDashboard().getId(),
                                widget.getPosition());
        }
}
