
package com.axlero.dashboard.service;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.entity.WidgetConfig;
import com.axlero.dashboard.repository.DashboardRepository;
import com.axlero.dashboard.repository.WidgetConfigRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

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

        WidgetConfig widget = new WidgetConfig();
        widget.setTitle(title);
        widget.setChartType(chartType);
        widget.setConfiguration(
                configuration == null ? Map.of() : configuration);
        widget.setDashboard(dashboard);

        return widgetConfigRepository.save(widget);
    }

    // Get all widgets by dashboard ID
    public List<WidgetConfig> getWidgetsByDashboard(Long dashboardId) {

        Dashboard dashboard = dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Dashboard not found"));

        return widgetConfigRepository.findByDashboard(dashboard);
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

    // Delete widget
    public void deleteWidget(Long widgetId) {

        WidgetConfig widget = getWidgetById(widgetId);
        widgetConfigRepository.delete(widget);
    }
}
