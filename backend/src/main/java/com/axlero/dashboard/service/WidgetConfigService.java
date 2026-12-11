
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

    public List<WidgetConfig> getWidgetsByDashboard(Long dashboardId) {

        Dashboard dashboard = dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Dashboard not found"));

        return widgetConfigRepository.findByDashboard(dashboard);
    }
}
