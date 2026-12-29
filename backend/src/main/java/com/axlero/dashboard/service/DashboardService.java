
package com.axlero.dashboard.service;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.entity.Workspace;
import com.axlero.dashboard.repository.DashboardRepository;
import com.axlero.dashboard.repository.WorkspaceRepository;
import com.axlero.dashboard.exception.ResourceNotFoundException;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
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

    @CacheEvict(value = "dashboardsByWorkspace", key = "#workspaceId")
    public Dashboard createDashboard(
            String title,
            String description,
            Long workspaceId) {

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException(
                    "Dashboard title cannot be empty");
        }

        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workspace not found"));

        Dashboard dashboard = new Dashboard();
        dashboard.setTitle(title);
        dashboard.setDescription(description);
        dashboard.setWorkspace(workspace);

        return dashboardRepository.save(dashboard);
    }

    @Cacheable(value = "dashboardsByWorkspace", key = "#workspaceId")
    public List<Dashboard> getDashboardsByWorkspace(Long workspaceId) {

        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workspace not found"));

        return dashboardRepository.findByWorkspace(workspace);
    }

    @Cacheable(value = "dashboardsById", key = "#dashboardId")
    public Dashboard getDashboardById(Long dashboardId) {
        return dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Dashboard not found"));
    }

    @CacheEvict(value = { "dashboardsById", "dashboardsByWorkspace" }, allEntries = true)
    public void deleteDashboard(Long dashboardId) {
        Dashboard dashboard = dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Dashboard not found"));

        dashboardRepository.delete(dashboard);
    }
}
