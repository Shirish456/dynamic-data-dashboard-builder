
package com.axlero.dashboard;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "datasets")
public class Dataset {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "dataset_id")
    private Long id;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private String fileType;

    private Integer rowCount;

    private Integer columnCount;

    @Column(columnDefinition = "TEXT")
    private String columnsJson;

    @Column(columnDefinition = "TEXT")
    private String dataJson;

    private LocalDateTime uploadedAt;
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private com.axlero.dashboard.entity.User owner;

    @PrePersist
    protected void onCreate() {
        uploadedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public Integer getRowCount() {
        return rowCount;
    }

    public void setRowCount(Integer rowCount) {
        this.rowCount = rowCount;
    }

    public Integer getColumnCount() {
        return columnCount;
    }

    public void setColumnCount(Integer columnCount) {
        this.columnCount = columnCount;
    }

    public String getColumnsJson() {
        return columnsJson;
    }

    public void setColumnsJson(String columnsJson) {
        this.columnsJson = columnsJson;
    }

    public String getDataJson() {
        return dataJson;
    }

    public void setDataJson(String dataJson) {
        this.dataJson = dataJson;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public com.axlero.dashboard.entity.User getOwner() {
        return owner;
    }

    public void setOwner(com.axlero.dashboard.entity.User owner) {
        this.owner = owner;
    }

    @JsonIgnore
    @OneToMany(mappedBy = "dataset", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DatasetRow> datasetRows = new ArrayList<>();

    public List<DatasetRow> getDatasetRows() {
        return datasetRows;
    }

    public void setDatasetRows(List<DatasetRow> datasetRows) {
        this.datasetRows = datasetRows;
    }

    public void addDatasetRow(DatasetRow row) {
        datasetRows.add(row);
        row.setDataset(this);
    }
}
