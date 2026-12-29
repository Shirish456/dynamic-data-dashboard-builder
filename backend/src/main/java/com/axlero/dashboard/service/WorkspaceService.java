
package com.axlero.dashboard.service;

import com.axlero.dashboard.entity.User;
import com.axlero.dashboard.entity.Workspace;
import com.axlero.dashboard.repository.UserRepository;
import com.axlero.dashboard.repository.WorkspaceRepository;
import com.axlero.dashboard.exception.ResourceNotFoundException;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;

    public WorkspaceService(
            WorkspaceRepository workspaceRepository,
            UserRepository userRepository) {
        this.workspaceRepository = workspaceRepository;
        this.userRepository = userRepository;
    }

    @CacheEvict(value = "workspacesByOwner", key = "#ownerId")
    public Workspace createWorkspace(String name, Long ownerId) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Workspace name cannot be empty");
        }

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found"));

        Workspace workspace = new Workspace();
        workspace.setName(name);
        workspace.setOwner(owner);

        return workspaceRepository.save(workspace);
    }

    @Cacheable(value = "workspacesByOwner", key = "#ownerId")
    public List<Workspace> getWorkspacesByOwner(Long ownerId) {

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found"));

        return workspaceRepository.findByOwner(owner);
    }

    @CacheEvict(value = {
            "workspacesByOwner",
            "dashboardsByWorkspace",
            "dashboardsById"
    }, allEntries = true)
    public void deleteWorkspace(Long workspaceId) {

        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workspace not found"));

        workspaceRepository.delete(workspace);
    }
}
