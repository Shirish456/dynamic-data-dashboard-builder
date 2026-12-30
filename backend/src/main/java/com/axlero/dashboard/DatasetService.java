
package com.axlero.dashboard;

import com.axlero.dashboard.entity.User;
import com.axlero.dashboard.repository.UserRepository;
import com.axlero.dashboard.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DatasetService {

    private final DatasetRepository datasetRepository;
    private final UserRepository userRepository;

    public DatasetService(
            DatasetRepository datasetRepository,
            UserRepository userRepository) {

        this.datasetRepository = datasetRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found"));
    }

    public Dataset saveDataset(Dataset dataset, String email) {
        User user = getUser(email);
        dataset.setOwner(user);
        return datasetRepository.save(dataset);
    }

    public List<Dataset> getAllDatasets(String email) {
        User user = getUser(email);
        return datasetRepository.findByOwner_Id(user.getId());
    }

    public Dataset getDatasetById(Long id, String email) {
        User user = getUser(email);

        return datasetRepository.findByIdAndOwner_Id(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Dataset not found"));
    }

    public void deleteDataset(Long id, String email) {
        Dataset dataset = getDatasetById(id, email);
        datasetRepository.delete(dataset);
    }
}
