
package com.axlero.dashboard.controller;

import com.axlero.dashboard.service.DashboardExportService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboards")
public class DashboardExportController {

    private final DashboardExportService dashboardExportService;

    public DashboardExportController(
            DashboardExportService dashboardExportService) {

        this.dashboardExportService = dashboardExportService;
    }

    // Export dashboard as CSV
    @GetMapping("/{dashboardId}/export/csv")
    public ResponseEntity<byte[]> exportCsv(
            @PathVariable Long dashboardId,
            Authentication authentication) {

        byte[] file = dashboardExportService.exportCsv(
                dashboardId, authentication.getName());

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"dashboard-" +
                                dashboardId + ".csv\"")
                .contentType(new MediaType("text", "csv"))
                .contentLength(file.length)
                .body(file);
    }

    // Export dashboard as Excel
    @GetMapping("/{dashboardId}/export/excel")
    public ResponseEntity<byte[]> exportExcel(
            @PathVariable Long dashboardId,
            Authentication authentication) {

        byte[] file = dashboardExportService.exportExcel(
                dashboardId, authentication.getName());

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"dashboard-" +
                                dashboardId + ".xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .contentLength(file.length)
                .body(file);
    }
}
