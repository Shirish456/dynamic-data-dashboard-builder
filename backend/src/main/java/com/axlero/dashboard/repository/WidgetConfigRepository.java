
package com.axlero.dashboard.repository;

import com.axlero.dashboard.entity.Dashboard;
import com.axlero.dashboard.entity.WidgetConfig;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WidgetConfigRepository
        extends JpaRepository<WidgetConfig, Long> {

    List<WidgetConfig> findByDashboardOrderByPositionAsc(Dashboard dashboard);

    WidgetConfig findFirstByDashboardOrderByPositionDesc(Dashboard dashboard);
}
