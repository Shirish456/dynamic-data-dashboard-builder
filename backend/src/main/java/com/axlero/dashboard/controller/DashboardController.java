
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.service.DashboardService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

        @PostMapping
        public ResponseEntity<DashboardResponse> createDashboard(
                        @Valid @RequestBody DashboardRequest request) {

                Dashboard dashboard = dashboardService.createDashboard(
                                request.title(),
                                request.description(),
                                request.workspaceId());

                DashboardResponse response = toResponse(dashboard);

                return ResponseEntity.status(HttpStatus.CREATED).body(response);
        }

        @GetMapping("/workspace/{workspaceId}")
        public ResponseEntity<List<DashboardResponse>> getDashboards(
                        @PathVariable Long workspaceId) {

                List<DashboardResponse> dashboards = dashboardService
                                .getDashboardsByWorkspace(workspaceId)
                                .stream()
                                .map(this::toResponse)
                                .toList();

                return ResponseEntity.ok(dashboards);
        }

        @GetMapping("/{dashboardId}")
        public ResponseEntity<DashboardResponse> getDashboard(
                        @PathVariable Long dashboardId) {

                Dashboard dashboard = dashboardService.getDashboardById(dashboardId);

                return ResponseEntity.ok(toResponse(dashboard));
        }

        @DeleteMapping("/{dashboardId}")
        public ResponseEntity<String> deleteDashboard(
                        @PathVariable Long dashboardId) {

                dashboardService.deleteDashboard(dashboardId);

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
