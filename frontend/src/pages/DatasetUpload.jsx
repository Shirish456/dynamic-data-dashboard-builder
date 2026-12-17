
import { useEffect, useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import "./DatasetUpload.css";

function DatasetUpload({ dataset, onDatasetLoaded }) {
  const [fileName, setFileName] = useState(dataset?.fileName || "");
const [columns, setColumns] = useState(dataset?.columns || []);
const [data, setData] = useState(dataset?.rows || []);
const [error, setError] = useState("");
const [dragging, setDragging] = useState(false);

useEffect(() => {
  setFileName(dataset?.fileName || "");
  setColumns(dataset?.columns || []);
  setData(dataset?.rows || []);
}, [dataset]);
const handleRemoveDataset = () => {
  const confirmRemove = window.confirm(
    "Are you sure you want to remove this dataset?"
  );

  if (!confirmRemove) return;

  setFileName("");
  setColumns([]);
  setData([]);
  setError("");

  if (onDatasetLoaded) {
    onDatasetLoaded(null);
  }
};
  const handleParsedData = (rows, name) => {
    if (!rows || rows.length === 0) {
      setError("The uploaded file is empty or has no valid data.");
      return;
    }

    const detectedColumns = Object.keys(rows[0]);

    if (detectedColumns.length === 0) {
      setError("No columns found in the uploaded file.");
      return;
    }

    setFileName(name);
    setColumns(detectedColumns);
    setData(rows);
    setError("");

    if (onDatasetLoaded) {
      onDatasetLoaded({
        fileName: name,
        columns: detectedColumns,
        rows
      });
    }
  };

  const processFile = (file) => {
    if (!file) return;

    setError("");
    setFileName("");
    setColumns([]);
    setData([]);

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
        error: () => setError("Unable to read CSV file.")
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

      reader.onerror = () => setError("Unable to read file.");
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
            />
          </label>

          <span className="supported-formats">
            Supported formats: CSV, XLSX, XLS
          </span>
        </div>

        {error && (
          <div className="dataset-error">
            {error}
          </div>
        )}
      </div>

      {fileName && (
        <>
          <div className="dataset-file-info">
            <div className="file-icon">CSV</div>
           <div className="file-details">
  <strong>{fileName}</strong>
  <span>Dataset uploaded successfully</span>
</div>

<div className="dataset-file-actions">
  <button
    type="button"
    className="remove-dataset-button"
    onClick={handleRemoveDataset}
  >
    Remove Dataset
  </button>
</div>
            <span className="success-label">✓ Uploaded</span>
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
