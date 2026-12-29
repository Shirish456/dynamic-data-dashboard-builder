
package com.axlero.dashboard.service;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.entity.WidgetConfig;
import com.axlero.dashboard.repository.DashboardRepository;
import com.axlero.dashboard.repository.WidgetConfigRepository;
import com.axlero.dashboard.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;

@Service
public class WidgetConfigService {

        private final WidgetConfigRepository widgetConfigRepository;
        private final DashboardRepository dashboardRepository;

        public WidgetConfigService(
                        WidgetConfigRepository widgetConfigRepository,
                        DashboardRepository dashboardRepository) {
                this.widgetConfigRepository = widgetConfigRepository;
                this.dashboardRepository = dashboardRepository;
        }

        // Create widget
        public WidgetConfig createWidget(
                        String title,
                        String chartType,
                        Map<String, Object> configuration,
                        Long dashboardId) {

                if (title == null || title.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Widget title cannot be empty");
                }

                if (chartType == null || chartType.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Chart type cannot be empty");
                }

                Dashboard dashboard = dashboardRepository.findById(dashboardId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Dashboard not found"));

                WidgetConfig lastWidget = widgetConfigRepository
                                .findFirstByDashboardOrderByPositionDesc(dashboard);

                int nextPosition = lastWidget == null
                                ? 0
                                : lastWidget.getPosition() + 1;

                WidgetConfig widget = new WidgetConfig();
                widget.setTitle(title);
                widget.setChartType(chartType);
                widget.setConfiguration(
                                configuration == null ? Map.of() : configuration);
                widget.setDashboard(dashboard);
                widget.setPosition(nextPosition);

                return widgetConfigRepository.save(widget);
        }

        // Get all widgets by dashboard ID in saved order
        public List<WidgetConfig> getWidgetsByDashboard(Long dashboardId) {

                Dashboard dashboard = dashboardRepository.findById(dashboardId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Dashboard not found"));

                return widgetConfigRepository
                                .findByDashboardOrderByPositionAsc(dashboard);
        }

        // Get widget by ID
        public WidgetConfig getWidgetById(Long widgetId) {

                return widgetConfigRepository.findById(widgetId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Widget not found"));
        }

        // Update widget
        public WidgetConfig updateWidget(
                        Long widgetId,
                        String title,
                        String chartType,
                        Map<String, Object> configuration) {

                WidgetConfig widget = getWidgetById(widgetId);

                if (title == null || title.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Widget title cannot be empty");
                }

                if (chartType == null || chartType.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Chart type cannot be empty");
                }

                widget.setTitle(title);
                widget.setChartType(chartType);
                widget.setConfiguration(
                                configuration == null ? Map.of() : configuration);

                return widgetConfigRepository.save(widget);
        }

        // Reorder widgets and save their positions
        @Transactional
        public List<WidgetConfig> reorderWidgets(
                        Long dashboardId,
                        List<Long> widgetIds) {

                Dashboard dashboard = dashboardRepository.findById(dashboardId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Dashboard not found"));

                List<WidgetConfig> existingWidgets = widgetConfigRepository
                                .findByDashboardOrderByPositionAsc(dashboard);

                // Reject duplicate IDs
                Set<Long> requestedIds = new HashSet<>(widgetIds);

                if (requestedIds.size() != widgetIds.size()) {
                        throw new IllegalArgumentException(
                                        "Duplicate widget IDs are not allowed");
                }

                // Ensure all and only this dashboard's widgets are included
                Set<Long> existingIds = new HashSet<>();

                for (WidgetConfig widget : existingWidgets) {
                        existingIds.add(widget.getId());
                }

                if (!existingIds.equals(requestedIds)) {
                        throw new IllegalArgumentException(
                                        "Widget IDs must match the widgets in this dashboard");
                }

                // Apply the new order
                Map<Long, WidgetConfig> widgetMap = new java.util.HashMap<>();

                for (WidgetConfig widget : existingWidgets) {
                        widgetMap.put(widget.getId(), widget);
                }

                List<WidgetConfig> reorderedWidgets = new ArrayList<>();

                for (int i = 0; i < widgetIds.size(); i++) {
                        WidgetConfig widget = widgetMap.get(widgetIds.get(i));
                        widget.setPosition(i);
                        reorderedWidgets.add(widget);
                }

                return widgetConfigRepository.saveAll(reorderedWidgets);
        }

        // Delete widget
        public void deleteWidget(Long widgetId) {

                WidgetConfig widget = getWidgetById(widgetId);
                widgetConfigRepository.delete(widget);
        }
}
