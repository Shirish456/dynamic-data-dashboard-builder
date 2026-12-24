
import { useEffect, useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import api from "../services/api";
import "./DatasetUpload.css";

function DatasetUpload({ onDatasetLoaded }) {
  const [fileName, setFileName] = useState("");
  const [columns, setColumns] = useState([]);
  const [data, setData] = useState([]);
  const [datasetId, setDatasetId] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  // Restore dataset from PostgreSQL
  useEffect(() => {
    const loadDataset = async () => {
      setLoading(true);

      try {
        const response = await api.get("/api/datasets");
        const datasets = response.data;

        if (datasets && datasets.length > 0) {
          const latestDataset = datasets[datasets.length - 1];

          const restoredDataset = {
            id: latestDataset.id,
            fileName: latestDataset.fileName,
            fileType: latestDataset.fileType,
            columns: JSON.parse(latestDataset.columnsJson),
            rows: JSON.parse(latestDataset.dataJson)
          };

          setDatasetId(restoredDataset.id);
          setFileName(restoredDataset.fileName);
          setColumns(restoredDataset.columns);
          setData(restoredDataset.rows);
          console.log("DATASET SENT TO APP:", restoredDataset);
          onDatasetLoaded?.(restoredDataset);
        } else {
          clearDatasetState();
        }
      } catch (error) {
        console.error("Unable to load datasets:", error);
        setError("Unable to load datasets from the server.");
      } finally {
        setLoading(false);
      }
    };

    loadDataset();
  }, [onDatasetLoaded]);

  // Clear dataset from React state
  const clearDatasetState = () => {
    setDatasetId(null);
    setFileName("");
    setColumns([]);
    setData([]);
    onDatasetLoaded?.(null);
  };

  // Upload parsed dataset to PostgreSQL
  const handleParsedData = async (rows, name) => {
    if (!rows || rows.length === 0) {
      setError("The uploaded file is empty or has no valid data.");
      return;
    }

    const detectedColumns = Object.keys(rows[0]);

    if (detectedColumns.length === 0) {
      setError("No columns found in the uploaded file.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const fileType = name.split(".").pop().toUpperCase();

      const response = await api.post("/api/datasets", {
        fileName: name,
        fileType,
        columns: detectedColumns,
        rows
      });

      const savedDataset = {
        id: response.data.id,
        fileName: response.data.fileName,
        fileType: response.data.fileType,
        columns: JSON.parse(response.data.columnsJson),
        rows: JSON.parse(response.data.dataJson)
      };

      setDatasetId(savedDataset.id);
      setFileName(savedDataset.fileName);
      setColumns(savedDataset.columns);
      setData(savedDataset.rows);

      onDatasetLoaded?.(savedDataset);
    } catch (error) {
      console.error("Dataset upload failed:", error);

      setError(
        error.response?.data?.message ||
        "Unable to save dataset to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Remove dataset from PostgreSQL
  const handleRemoveDataset = async () => {
    const confirmRemove = window.confirm(
      "Are you sure you want to remove this dataset?"
    );

    if (!confirmRemove) return;

    try {
      setLoading(true);
      setError("");

      if (datasetId !== null) {
        await api.delete(`/api/datasets/${datasetId}`);
      }

      clearDatasetState();
    } catch (error) {
      console.error("Dataset deletion failed:", error);

      setError(
        "Unable to remove dataset from the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Process uploaded file
  const processFile = (file) => {
    if (!file) return;

    setError("");

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["csv", "xlsx", "xls"].includes(extension)) {
      setError("Please upload a CSV or Excel file.");
      return;
    }

    if (extension === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          handleParsedData(results.data, file.name);
        },
        error: () => {
          setError("Unable to read CSV file.");
        }
      });
    } else {
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const workbook = XLSX.read(event.target.result, {
            type: "array"
          });

          const firstSheet =
            workbook.Sheets[workbook.SheetNames[0]];

          const rows = XLSX.utils.sheet_to_json(firstSheet, {
            defval: ""
          });

          handleParsedData(rows, file.name);
        } catch {
          setError("Unable to read Excel file.");
        }
      };

      reader.onerror = () => {
        setError("Unable to read Excel file.");
      };

      reader.readAsArrayBuffer(file);
    }
  };

  const handleFileChange = (event) => {
    processFile(event.target.files[0]);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    processFile(event.dataTransfer.files[0]);
  };

  return (
    <div className="dataset-page">
      <div className="dataset-header">
        <div>
          <span className="dataset-eyebrow">DATA MANAGEMENT</span>
          <h1>Upload Dataset</h1>
          <p>
            Import your data and turn it into meaningful visual insights.
          </p>
        </div>
      </div>

      <div className="dataset-upload-card">
        <div
          className={`dataset-dropzone ${dragging ? "dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <div className="upload-icon">
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>

          <h3>Choose a dataset to upload</h3>
          <p>Drag and drop your file here, or browse your computer.</p>

          <label className="upload-button">
            Browse Files
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              disabled={loading}
            />
          </label>

          <span className="supported-formats">
            Supported formats: CSV, XLSX, XLS
          </span>
        </div>

        {loading && <p>Processing dataset...</p>}

        {error && (
          <div className="dataset-error">
            {error}
          </div>
        )}
      </div>

      {fileName && (
        <>
          <div className="dataset-file-info">
            <div className="file-icon">
              {fileName.split(".").pop().toUpperCase()}
            </div>

            <div className="file-details">
              <strong>{fileName}</strong>
              <span>Dataset uploaded successfully</span>
            </div>

            <div className="dataset-file-actions">
              <span className="success-label">✓ Uploaded</span>

              <button
                type="button"
                className="remove-dataset-button"
                onClick={handleRemoveDataset}
                disabled={loading}
              >
                Remove Dataset
              </button>
            </div>
          </div>

          <div className="dataset-stats">
            <div className="dataset-stat-card">
              <span>Total Rows</span>
              <strong>{data.length}</strong>
            </div>

            <div className="dataset-stat-card">
              <span>Total Columns</span>
              <strong>{columns.length}</strong>
            </div>

            <div className="dataset-stat-card">
              <span>File Format</span>
              <strong>
                {fileName.split(".").pop().toUpperCase()}
              </strong>
            </div>
          </div>

          <div className="dataset-preview-card">
            <div className="preview-heading">
              <div>
                <h2>Dataset Preview</h2>
                <p>Review the first 10 records of your dataset.</p>
              </div>
              <span>{data.length} records</span>
            </div>

            <div className="column-tags">
              {columns.map((column) => (
                <span key={column}>{column}</span>
              ))}
            </div>

            <div className="dataset-table-wrapper">
              <table className="dataset-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {data.slice(0, 10).map((row, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      {columns.map((column) => (
                        <td key={column}>
                          {String(row[column] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DatasetUpload;
