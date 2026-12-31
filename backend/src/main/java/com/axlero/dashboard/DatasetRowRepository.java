package com.axlero.dashboard;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DatasetRowRepository
        extends JpaRepository<DatasetRow, Long>,
        DatasetRowRepositoryCustom {

    List<DatasetRow> findByDataset_Id(Long datasetId);

    long countByDataset_Id(Long datasetId);
}