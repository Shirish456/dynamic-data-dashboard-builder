package com.axlero.dashboard;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/datasets")
@CrossOrigin(origins = "http://localhost:5173")
public class DatasetController {

    private final DatasetService datasetService;
    private final ObjectMapper objectMapper;

    public DatasetController(
            DatasetService datasetService,
            ObjectMapper objectMapper) {
        this.datasetService = datasetService;
        this.objectMapper = objectMapper;
    }

    @PostMapping
    public ResponseEntity<Dataset> uploadDataset(
            @RequestBody DatasetUploadRequest request,
            @AuthenticationPrincipal UserDetails userDetails) throws Exception {

        Dataset dataset = new Dataset();
        dataset.setFileName(request.fileName());
        dataset.setFileType(request.fileType());
        dataset.setRowCount(request.rows().size());
        dataset.setColumnCount(request.columns().size());
        dataset.setColumnsJson(objectMapper.writeValueAsString(request.columns()));
        dataset.setDataJson(objectMapper.writeValueAsString(request.rows()));
        // Store each dataset row separately in the dataset_rows table
        for (Map<String, Object> rowData : request.rows()) {

            DatasetRow datasetRow = new DatasetRow();

            datasetRow.setRowData(objectMapper.valueToTree(rowData));

            dataset.addDatasetRow(datasetRow);
        }

        Dataset savedDataset = datasetService.saveDataset(
                dataset, userDetails.getUsername());

        return ResponseEntity.status(HttpStatus.CREATED).body(savedDataset);
    }

    @GetMapping
    public ResponseEntity<List<Dataset>> getAllDatasets(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                datasetService.getAllDatasets(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Dataset> getDatasetById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                datasetService.getDatasetById(id, userDetails.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteDataset(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        datasetService.deleteDataset(id, userDetails.getUsername());

        return ResponseEntity.ok("Dataset deleted successfully");
    }

    public record DatasetUploadRequest(
            String fileName,
            String fileType,
            List<String> columns,
            List<Map<String, Object>> rows) {
    }
}