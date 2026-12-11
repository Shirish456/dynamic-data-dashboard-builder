
package com.axlero.dashboard.repository;

import com.axlero.dashboard.entity.Workspace;
import com.axlero.dashboard.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkspaceRepository
        extends JpaRepository<Workspace, Long> {

    List<Workspace> findByOwner(User owner);

}
