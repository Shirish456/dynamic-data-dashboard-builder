
package com.axlero.dashboard;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/metrics")
@CrossOrigin(origins = "http://localhost:5173")
public class MetricController {

    private final MetricService metricService;

    public MetricController(MetricService metricService) {
        this.metricService = metricService;
    }

    @PostMapping
    public ResponseEntity<MetricResponse> calculateMetric(
            @RequestBody MetricRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        MetricResponse response = metricService.calculateMetric(
                request,
                userDetails.getUsername());

        return ResponseEntity.ok(response);
    }
}
