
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

    // Create dashboard only inside the authenticated user's workspace
    @CacheEvict(value = "dashboardsByWorkspace", allEntries = true)
    public Dashboard createDashboard(
            String title,
            String description,
            Long workspaceId,
            String ownerEmail) {

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException(
                    "Dashboard title cannot be empty");
        }

        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workspace not found"));

        if (!workspace.getOwner().getEmail().equals(ownerEmail)) {
            throw new ResourceNotFoundException(
                    "Workspace not found");
        }

        Dashboard dashboard = new Dashboard();
        dashboard.setTitle(title);
        dashboard.setDescription(description);
        dashboard.setWorkspace(workspace);

        return dashboardRepository.save(dashboard);
    }

    // Get dashboards only from the authenticated user's workspace
    @Cacheable(value = "dashboardsByWorkspace", key = "#ownerEmail + ':' + #workspaceId")
    public List<Dashboard> getDashboardsByWorkspace(
            Long workspaceId,
            String ownerEmail) {

        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workspace not found"));

        if (!workspace.getOwner().getEmail().equals(ownerEmail)) {
            throw new ResourceNotFoundException(
                    "Workspace not found");
        }

        return dashboardRepository.findByWorkspace(workspace);
    }

    // Retrieve dashboard only if it belongs to the authenticated user
    @Cacheable(value = "dashboardsById", key = "#ownerEmail + ':' + #dashboardId")
    public Dashboard getDashboardById(
            Long dashboardId,
            String ownerEmail) {

        Dashboard dashboard = dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Dashboard not found"));

        if (!dashboard.getWorkspace()
                .getOwner()
                .getEmail()
                .equals(ownerEmail)) {

            throw new ResourceNotFoundException(
                    "Dashboard not found");
        }

        return dashboard;
    }

    // Delete only the authenticated user's dashboard
    @CacheEvict(value = {
            "dashboardsById",
            "dashboardsByWorkspace"
    }, allEntries = true)
    public void deleteDashboard(
            Long dashboardId,
            String ownerEmail) {

        Dashboard dashboard = dashboardRepository.findById(dashboardId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Dashboard not found"));

        if (!dashboard.getWorkspace()
                .getOwner()
                .getEmail()
                .equals(ownerEmail)) {

            throw new ResourceNotFoundException(
                    "Dashboard not found");
        }

        dashboardRepository.delete(dashboard);
    }
}
