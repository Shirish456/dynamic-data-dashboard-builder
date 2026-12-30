
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.service.DashboardService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/dashboards")
public class DashboardController {

        private final DashboardService dashboardService;

        public DashboardController(DashboardService dashboardService) {
                this.dashboardService = dashboardService;
        }

        public record DashboardRequest(
                        @NotBlank @Size(max = 150) String title,
                        String description,
                        @NotNull Long workspaceId) {
        }

        public record DashboardResponse(
                        Long id,
                        String title,
                        String description,
                        Long workspaceId,
                        LocalDateTime createdAt) {
        }

        // Create dashboard for the authenticated user
        @PostMapping
        public ResponseEntity<DashboardResponse> createDashboard(
                        @Valid @RequestBody DashboardRequest request,
                        Authentication authentication) {

                Dashboard dashboard = dashboardService.createDashboard(
                                request.title(),
                                request.description(),
                                request.workspaceId(),
                                authentication.getName());

                DashboardResponse response = toResponse(dashboard);

                return ResponseEntity.status(HttpStatus.CREATED).body(response);
        }

        // Get dashboards belonging to the authenticated user's workspace
        @GetMapping("/workspace/{workspaceId}")
        public ResponseEntity<List<DashboardResponse>> getDashboards(
                        @PathVariable Long workspaceId,
                        Authentication authentication) {

                List<DashboardResponse> dashboards = dashboardService
                                .getDashboardsByWorkspace(
                                                workspaceId,
                                                authentication.getName())
                                .stream()
                                .map(this::toResponse)
                                .toList();

                return ResponseEntity.ok(dashboards);
        }

        // Get dashboard details after checking ownership
        @GetMapping("/{dashboardId}")
        public ResponseEntity<DashboardResponse> getDashboard(
                        @PathVariable Long dashboardId,
                        Authentication authentication) {

                Dashboard dashboard = dashboardService.getDashboardById(
                                dashboardId,
                                authentication.getName());

                return ResponseEntity.ok(toResponse(dashboard));
        }

        // Delete only the authenticated user's dashboard
        @DeleteMapping("/{dashboardId}")
        public ResponseEntity<String> deleteDashboard(
                        @PathVariable Long dashboardId,
                        Authentication authentication) {

                dashboardService.deleteDashboard(
                                dashboardId,
                                authentication.getName());

                return ResponseEntity.ok("Dashboard deleted successfully");
        }

        private DashboardResponse toResponse(Dashboard dashboard) {
                return new DashboardResponse(
                                dashboard.getId(),
                                dashboard.getTitle(),
                                dashboard.getDescription(),
                                dashboard.getWorkspace().getId(),
                                dashboard.getCreatedAt());
        }
}
