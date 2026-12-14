
package com.axlero.dashboard.controller;

import com.axlero.dashboard.entity.Workspace;
import com.axlero.dashboard.service.WorkspaceService;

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
@RequestMapping("/api/workspaces")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    public record CreateWorkspaceRequest(
            @NotBlank @Size(max = 150) String name,

            @NotNull Long ownerId) {
    }

    public record WorkspaceResponse(
            Long id,
            String name,
            Long ownerId,
            LocalDateTime createdAt) {
    }

    @PostMapping
    public ResponseEntity<WorkspaceResponse> createWorkspace(
            @Valid @RequestBody CreateWorkspaceRequest request) {

        Workspace workspace = workspaceService.createWorkspace(
                request.name(),
                request.ownerId());

        WorkspaceResponse response = new WorkspaceResponse(
                workspace.getId(),
                workspace.getName(),
                workspace.getOwner().getId(),
                workspace.getCreatedAt());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<WorkspaceResponse>> getWorkspaces(
            @PathVariable Long ownerId) {

        List<WorkspaceResponse> responses = workspaceService
                .getWorkspacesByOwner(ownerId)
                .stream()
                .map(workspace -> new WorkspaceResponse(
                        workspace.getId(),
                        workspace.getName(),
                        workspace.getOwner().getId(),
                        workspace.getCreatedAt()))
                .toList();

        return ResponseEntity.ok(responses);
    }

    @DeleteMapping("/{workspaceId}")
    public ResponseEntity<String> deleteWorkspace(
            @PathVariable Long workspaceId) {

        workspaceService.deleteWorkspace(workspaceId);

        return ResponseEntity.ok("Workspace deleted successfully");
    }

}
