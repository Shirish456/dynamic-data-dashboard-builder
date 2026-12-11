
package com.axlero.dashboard.repository;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.entity.Workspace;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DashboardRepository
        extends JpaRepository<Dashboard, Long> {

    List<Dashboard> findByWorkspace(Workspace workspace);
}
