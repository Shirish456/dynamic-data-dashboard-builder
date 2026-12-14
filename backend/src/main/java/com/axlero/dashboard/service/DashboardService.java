
package com.axlero.dashboard.service;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.entity.Workspace;
import com.axlero.dashboard.repository.DashboardRepository;
import com.axlero.dashboard.repository.WorkspaceRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DashboardService {

    private final DashboardRepository dashboardRepository;
    private final WorkspaceRepository workspaceRepository;

    public DashboardService(
            DashboardRepository dashboardRepository,
            WorkspaceRepository workspaceRepository) {
        this.dashboardRepository = dashboardRepository;
        this.workspaceRepository = workspaceRepository;
    }

    public Dashboard createDashboard(
            String title,
            String description,
            Long workspaceId) {

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException(
                    "Dashboard title cannot be empty");
        }

        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Workspace not found"));

        Dashboard dashboard = new Dashboard();
        dashboard.setTitle(title);
        dashboard.setDescription(description);
        dashboard.setWorkspace(workspace);

        return dashboardRepository.save(dashboard);
    }

    public List<Dashboard> getDashboardsByWorkspace(Long workspaceId) {

        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Workspace not found"));

        return dashboardRepository.findByWorkspace(workspace);
    }

    public Dashboard getDashboardById(Long dashboardId) {
        return dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Dashboard not found"));
    }

    public void deleteDashboard(Long dashboardId) {
        Dashboard dashboard = dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Dashboard not found"));

        dashboardRepository.delete(dashboard);
    }
}
