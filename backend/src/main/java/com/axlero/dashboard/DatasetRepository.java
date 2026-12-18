package com.axlero.dashboard;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DatasetRepository extends JpaRepository<Dataset, Long> {

    List<Dataset> findByOwner_Id(Long ownerId);

    Optional<Dataset> findByIdAndOwner_Id(Long id, Long ownerId);
}