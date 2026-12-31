
import { useEffect, useMemo, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import {
  useSortable,
  isSortable,
} from "@dnd-kit/react/sortable";
import api from "../services/api";
import ChartRenderer from "../components/ChartRenderer";
import "./Widgets.css";
function SortableWidget({ widget, index, children }) {
  const { ref, handleRef, isDragging } = useSortable({
    id: widget.id,
    index,
  });

  return (
    <div
      ref={ref}
      className={`managed-widget-card ${
        isDragging ? "dragging" : ""
      }`}
    >
      <button
        ref={handleRef}
        type="button"
        className="widget-drag-handle"
        aria-label={`Drag ${widget.title} to reorder`}
      >
        ⠿ Drag to reorder
      </button>

      {children}
    </div>
  );
}
function Widgets({ dataset }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [dashboards, setDashboards] = useState([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const [selectedDashboard, setSelectedDashboard] = useState("");

  const [widgets, setWidgets] = useState([]);
  const [title, setTitle] = useState("");
  const [chartType, setChartType] = useState("BAR");

  const [configuration, setConfiguration] = useState({
    xAxis: "Month",
    yAxis: "Revenue",
    secondaryYAxis: "Profit",
    color: "#4F46E5",
  });
  // Metric calculation states
const [dataMode, setDataMode] = useState("RAW");
const [metricOperation, setMetricOperation] = useState("SUM");
const [metricField, setMetricField] = useState("");
const [metricGroupBy, setMetricGroupBy] = useState("");

  const [editingWidget, setEditingWidget] = useState(null);
  const [viewingWidget, setViewingWidget] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Search, filter and sorting states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterChartType, setFilterChartType] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("MANUAL");

  // Automatically detect category and numeric columns
  const { categoryColumns, numericColumns } = useMemo(() => {
    if (!dataset?.columns?.length || !dataset?.rows?.length) {
      return {
        categoryColumns: [],
        numericColumns: [],
      };
    }

    const categories = [];
    const numbers = [];

    dataset.columns.forEach((column) => {
      const values = dataset.rows
        .map((row) => row[column])
        .filter(
          (value) =>
            value !== "" &&
            value !== null &&
            value !== undefined
        );

      if (values.length === 0) return;

      const isNumeric = values.every(
        (value) =>
          typeof value === "number" ||
          (String(value).trim() !== "" &&
            Number.isFinite(Number(value)))
      );

      if (isNumeric) {
        numbers.push(column);
      } else {
        categories.push(column);
      }
    });

    return {
      categoryColumns: categories,
      numericColumns: numbers,
    };
  }, [dataset]);

  // Scatter charts require a numeric X-axis.
  const xAxisOptions = useMemo(() => {
    if (chartType === "SCATTER") {
      return numericColumns.length > 0
        ? numericColumns
        : dataset?.columns || [];
    }

    return categoryColumns.length > 0
      ? categoryColumns
      : dataset?.columns || ["Month", "Category"];
  }, [chartType, numericColumns, categoryColumns, dataset]);

  const yAxisOptions =
    numericColumns.length > 0
      ? numericColumns
      : dataset?.columns || ["Revenue", "Sales"];

  // Second numeric column for Combo and Stacked Bar charts.
  const secondaryYAxisOptions = numericColumns.filter(
    (column) => column !== configuration.yAxis
  );
  // Available fields for metric calculation
const metricFieldOptions =
  metricOperation === "COUNT"
    ? dataset?.columns || []
    : numericColumns;
  // Search, filter and sort widgets
  const filteredWidgets = useMemo(() => {
    let result = [...widgets];

    // Search by widget title
    if (searchTerm.trim()) {
      result = result.filter((widget) =>
        widget.title
          .toLowerCase()
          .includes(searchTerm.trim().toLowerCase())
      );
    }

    // Filter by chart type
    if (filterChartType !== "ALL") {
      result = result.filter(
        (widget) => widget.chartType === filterChartType
      );
    }

    // Sort widgets
    if (sortOrder === "MANUAL") {
  result.sort((a, b) => a.position - b.position);
} else if (sortOrder === "NEWEST") {
  result.sort((a, b) => b.id - a.id);
} else if (sortOrder === "OLDEST") {
  result.sort((a, b) => a.id - b.id);
} else if (sortOrder === "TITLE") {
  result.sort((a, b) =>
    a.title.localeCompare(b.title)
  );
}

    return result;
  }, [widgets, searchTerm, filterChartType, sortOrder]);

  // Automatically select suitable columns after dataset upload
  // or when the selected chart type changes.

  useEffect(() => {
    setConfiguration((previous) => {
      const nextXAxis = xAxisOptions.includes(previous.xAxis)
        ? previous.xAxis
        : xAxisOptions[0] || "";

      const nextYAxis = yAxisOptions.includes(previous.yAxis)
        ? previous.yAxis
        : yAxisOptions[0] || "";

      const availableSecondaryColumns = numericColumns.filter(
        (column) => column !== nextYAxis
      );

      const nextSecondaryYAxis =
        availableSecondaryColumns.includes(previous.secondaryYAxis)
          ? previous.secondaryYAxis
          : availableSecondaryColumns[0] || "";

      if (
        previous.xAxis === nextXAxis &&
        previous.yAxis === nextYAxis &&
        previous.secondaryYAxis === nextSecondaryYAxis
      ) {
        return previous;
      }

      return {
        ...previous,
        xAxis: nextXAxis,
        yAxis: nextYAxis,
        secondaryYAxis: nextSecondaryYAxis,
      };
    });
  }, [dataset, chartType, xAxisOptions, yAxisOptions, numericColumns]);
  // Set default metric fields when dataset changes
useEffect(() => {
  if (!dataset?.columns?.length) {
    setMetricField("");
    setMetricGroupBy("");
    return;
  }

  setMetricField((previous) =>
    metricFieldOptions.includes(previous)
      ? previous
      : metricFieldOptions[0] || ""
  );

  setMetricGroupBy((previous) =>
    categoryColumns.includes(previous)
      ? previous
      : categoryColumns[0] || ""
  );
}, [dataset, metricOperation, metricFieldOptions, categoryColumns]);
  // Load workspaces
 
  // Load workspaces belonging to the authenticated user
  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        setError("");

        const response = await api.get("/api/workspaces/owner");

        setWorkspaces(response.data);

        if (response.data.length > 0) {
          setSelectedWorkspace(String(response.data[0].id));
        } else {
          setSelectedWorkspace("");
          setDashboards([]);
          setSelectedDashboard("");
          setWidgets([]);
        }
      } catch (err) {
        console.error("Workspace loading error:", err);
        setError("Unable to load workspaces.");
      }
    };

    fetchWorkspaces();
  }, []);


  // Load dashboards when workspace changes
  useEffect(() => {
    if (!selectedWorkspace) {
      setDashboards([]);
      setSelectedDashboard("");
      return;
    }

    const fetchDashboards = async () => {
      try {
        setError("");
        setSelectedDashboard("");
        setDashboards([]);

        const response = await api.get(
          `/api/dashboards/workspace/${selectedWorkspace}`
        );

        setDashboards(response.data);

        if (response.data.length > 0) {
          setSelectedDashboard(String(response.data[0].id));
        }
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError("Unable to load dashboards.");
      }
    };

    fetchDashboards();
  }, [selectedWorkspace]);

  // Load widgets when dashboard changes
  useEffect(() => {
    if (!selectedDashboard) {
      setWidgets([]);
      return;
    }

    const fetchWidgets = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/api/widgets/dashboard/${selectedDashboard}`
        );

        setWidgets(response.data);
      } catch (err) {
        console.error("Widget loading error:", err);
        setError("Unable to load widgets.");
      } finally {
        setLoading(false);
      }
    };

    fetchWidgets();
  }, [selectedDashboard]);

  // Reset form
  const resetForm = () => {
    setTitle("");
    setChartType("BAR");

    setConfiguration({
      xAxis: categoryColumns[0] || "Month",
      yAxis: numericColumns[0] || "Revenue",
      secondaryYAxis:
        numericColumns.find(
          (column) => column !== numericColumns[0]
        ) || "",
      color: "#4F46E5",
    });

    setEditingWidget(null);
  };
  // Calculate metric using backend API
const handleCalculateMetric = async () => {
  if (!dataset?.id) {
    setError("Please upload a dataset first.");
    return;
  }

  if (!metricField) {
    setError("Please select a metric field.");
    return;
  }

  if (
    metricOperation !== "COUNT" &&
    !numericColumns.includes(metricField)
  ) {
    setError("Select a numeric field for this operation.");
    return;
  }

  try {
    setSaving(true);
    setError("");
    setSuccess("");

    const requestPayload = {
      datasetId: dataset.id,
      operation: metricOperation,
      field: metricField,
      groupBy: metricGroupBy || null,
      filters: [],
      sortBy: metricGroupBy ? "value" : null,
      sortDirection: "DESC",
      page: 0,
      size: 1000,
    };

    const response = await api.post(
      "/api/metrics",
      requestPayload
    );

    const metricResults = response.data.results || [];

    const xAxisKey = metricGroupBy || "Metric";
    const yAxisKey = metricField;

    const chartData = metricResults.map((item) => ({
      [xAxisKey]: metricGroupBy
        ? item.group
        : "Total",
      [yAxisKey]: Number(item.value ?? 0),
    }));

    setConfiguration((previous) => ({
      ...previous,
      xAxis: xAxisKey,
      yAxis: yAxisKey,
      data: chartData,
      dataMode: "METRIC",
      metricOperation,
      metricField,
      metricGroupBy,
    }));

    setSuccess(
      `Metric calculated successfully. ${chartData.length} result(s) generated.`
    );

  } catch (err) {
    console.error("Metric calculation error:", err);

    setError(
      err.response?.data?.message ||
      err.response?.data?.error ||
      "Metric calculation failed. Please try again."
    );
  } finally {
    setSaving(false);
  }
};
  // Create or update widget
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !selectedDashboard) {
      setError("Enter a title and select a dashboard.");
      return;
    }

    if (!configuration.xAxis || !configuration.yAxis) {
      setError("Select valid X-axis and Y-axis columns.");
      return;
    }

    if (
      ["COMBO", "STACKED_BAR"].includes(chartType) &&
      (!configuration.secondaryYAxis ||
        configuration.secondaryYAxis === configuration.yAxis)
    ) {
      setError(
        "Select a second numeric column for this chart type."
      );
      return;
    }

    if (
      ["COMBO", "STACKED_BAR"].includes(chartType) &&
      numericColumns.length < 2
    ) {
      setError(
        "This chart requires at least two numeric columns in your dataset."
      );
      return;
    }

    if (chartType === "SCATTER" && numericColumns.length < 2) {
      setError(
        "Scatter Chart requires at least two numeric columns."
      );
      return;
    }

const payload = {
  title: title.trim(),
  chartType,
  configuration: {
    ...configuration,

    // Save the dataset used by this widget
    datasetId: dataset?.id ?? null,

    dataMode,

    ...(dataMode === "METRIC"
      ? {
          metricOperation,
          metricField,
          metricGroupBy,
        }
      : {}),
  },
};

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingWidget) {
        await api.put(`/api/widgets/${editingWidget.id}`, payload);
        setSuccess("Widget updated successfully.");
      } else {
        await api.post("/api/widgets", {
          ...payload,
          dashboardId: Number(selectedDashboard),
        });

        setSuccess("Widget created successfully.");
      }

      resetForm();

      const response = await api.get(
        `/api/widgets/dashboard/${selectedDashboard}`
      );

      setWidgets(response.data);
    } catch (err) {
      console.error("Widget save error:", err);
      setError(
        err.response?.data?.message || "Failed to save widget."
      );
    } finally {
      setSaving(false);
    }
  };

// Save the new widget order to PostgreSQL
const handleDragEnd = async (event) => {
  if (event.canceled) return;

  const { source } = event.operation;

  if (!isSortable(source)) return;

  const { initialIndex, index: newIndex } = source;

  if (initialIndex === newIndex) return;

  const previousWidgets = [...widgets];
  const reorderedWidgets = [...widgets];

  const [movedWidget] = reorderedWidgets.splice(initialIndex, 1);
  reorderedWidgets.splice(newIndex, 0, movedWidget);

  const updatedWidgets = reorderedWidgets.map((widget, index) => ({
    ...widget,
    position: index,
  }));

  setWidgets(updatedWidgets);

  try {
    await api.put(
      `/api/widgets/dashboard/${selectedDashboard}/reorder`,
      {
        widgetIds: updatedWidgets.map((widget) => widget.id),
      }
    );

    setSuccess("Widget order saved successfully.");
    setError("");
  } catch (err) {
    console.error("Widget reorder error:", err);
    setWidgets(previousWidgets);
    setError("Failed to save widget order.");
    setSuccess("");
  }
};

  // View widget details
  const handleViewWidget = async (widgetId) => {
    try {
      setError("");

      const response = await api.get(`/api/widgets/${widgetId}`);
      setViewingWidget(response.data);
    } catch (err) {
      console.error("Widget details error:", err);
      setError("Unable to load widget details.");
    }
  };

  // Edit widget
  const handleEditWidget = (widget) => {
    setEditingWidget(widget);
    setTitle(widget.title);
    setChartType(widget.chartType);
    setConfiguration(widget.configuration || {});

    setSuccess("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete widget
  const handleDeleteWidget = async (widget) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${widget.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/api/widgets/${widget.id}`);

      setWidgets((previous) =>
        previous.filter((item) => item.id !== widget.id)
      );

      if (editingWidget?.id === widget.id) {
        resetForm();
      }

      if (viewingWidget?.id === widget.id) {
        setViewingWidget(null);
      }

      setSuccess("Widget deleted successfully.");
    } catch (err) {
      console.error("Widget deletion error:", err);
      setError("Failed to delete widget.");
    }
  };

  // Use calculated data when available, otherwise use raw dataset
const getChartConfiguration = (widget) => {
  const savedConfiguration = widget.configuration || {};

  const chartData =
    savedConfiguration.dataMode === "METRIC"
      ? savedConfiguration.data
      : dataset?.rows || savedConfiguration.data;

  return {
    ...savedConfiguration,
    data: chartData,
  };
};

  const chartTypes = [
    { value: "BAR", label: "Bar Chart" },
    { value: "LINE", label: "Line Chart" },
    { value: "PIE", label: "Pie Chart" },
    { value: "AREA", label: "Area Chart" },
    { value: "SCATTER", label: "Scatter Chart" },
    { value: "HORIZONTAL_BAR", label: "Horizontal Bar Chart" },
    { value: "COMBO", label: "Combo Chart" },
    { value: "RADAR", label: "Radar Chart" },
    { value: "STACKED_BAR", label: "Stacked Bar Chart" },
  ];

  return (
    <div className="widgets-page">
      <div className="widgets-header">
        <div>
          <h2>Widget Management</h2>
          <p>Create and manage widgets inside your dashboards.</p>
        </div>
      </div>

      {dataset && (
        <p className="widget-success">
          Active dataset: {dataset.fileName}
        </p>
      )}

      {error && <p className="widget-error">{error}</p>}
      {success && <p className="widget-success">{success}</p>}

      <div className="widget-form-card">
        <h3>{editingWidget ? "Edit Widget" : "Create New Widget"}</h3>

        <form onSubmit={handleSubmit}>
          <label>Workspace</label>

          <select
            value={selectedWorkspace}
            onChange={(e) => setSelectedWorkspace(e.target.value)}
            required
          >
            <option value="">Select Workspace</option>

            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>

          <label>Dashboard</label>

          <select
            value={selectedDashboard}
            onChange={(e) => setSelectedDashboard(e.target.value)}
            required
            disabled={!dashboards.length}
          >
            <option value="">Select Dashboard</option>

            {dashboards.map((dashboard) => (
              <option key={dashboard.id} value={dashboard.id}>
                {dashboard.title}
              </option>
            ))}
          </select>

          <label>Widget Title</label>

          <input
            type="text"
            placeholder="Enter widget title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
            required
          />

          <label>Chart Type</label>

          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
          >
            {chartTypes.map((chart) => (
              <option key={chart.value} value={chart.value}>
                {chart.label}
              </option>
            ))}
          </select>
          {/* DATA CALCULATION MODE */}
<label>Data Calculation Mode</label>

<select
  value={dataMode}
  onChange={(e) => setDataMode(e.target.value)}
>
  <option value="RAW">Raw Dataset</option>
  <option value="METRIC">Calculated Data</option>
</select>

{dataMode === "METRIC" && (
  <>
    <label>Metric Operation</label>

    <select
      value={metricOperation}
      onChange={(e) => setMetricOperation(e.target.value)}
    >
      <option value="SUM">SUM</option>
      <option value="AVG">AVERAGE</option>
      <option value="COUNT">COUNT</option>
      <option value="MIN">MINIMUM</option>
      <option value="MAX">MAXIMUM</option>
    </select>

    <label>Metric Field</label>

    <select
      value={metricField}
      onChange={(e) => setMetricField(e.target.value)}
      required
    >
      <option value="">Select metric field</option>

      {metricFieldOptions.map((column) => (
        <option key={column} value={column}>
          {column}
        </option>
      ))}
    </select>

    <label>Group By (Optional)</label>

    <select
      value={metricGroupBy}
      onChange={(e) => setMetricGroupBy(e.target.value)}
    >
      <option value="">No Grouping</option>

      {categoryColumns.map((column) => (
        <option key={column} value={column}>
          {column}
        </option>
      ))}
    </select>
    <button
  type="button"
  onClick={handleCalculateMetric}
  disabled={
    saving ||
    !dataset?.id ||
    !metricField
  }
  style={{
    padding: "12px 20px",
    marginTop: "12px",
    background: "#16a34a",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
  }}
>
  {saving ? "Calculating..." : "Calculate Metric"}
</button>
  </>
)}

          <label>
            {chartType === "SCATTER"
              ? "X-Axis / Numeric Value"
              : "X-Axis / Category"}
          </label>

          <select
            value={configuration.xAxis || ""}
            onChange={(e) =>
              setConfiguration((previous) => ({
                ...previous,
                xAxis: e.target.value,
              }))
            }
          >
            {xAxisOptions.map((column) => (
              <option key={column} value={column}>
                {column}
              </option>
            ))}
          </select>

          <label>Y-Axis / Value</label>

          <select
            value={configuration.yAxis || ""}
            onChange={(e) =>
              setConfiguration((previous) => ({
                ...previous,
                yAxis: e.target.value,
              }))
            }
          >
            {yAxisOptions.map((column) => (
              <option key={column} value={column}>
                {column}
              </option>
            ))}
          </select>

          {["COMBO", "STACKED_BAR"].includes(chartType) && (
            <>
              <label>Second Y-Axis / Value</label>

              <select
                value={configuration.secondaryYAxis || ""}
                onChange={(e) =>
                  setConfiguration((previous) => ({
                    ...previous,
                    secondaryYAxis: e.target.value,
                  }))
                }
              >
                <option value="">Select second numeric column</option>

                {secondaryYAxisOptions.map((column) => (
                  <option key={column} value={column}>
                    {column}
                  </option>
                ))}
              </select>

              {numericColumns.length < 2 && (
                <p className="widget-error">
                  This chart requires at least two numeric columns.
                </p>
              )}
            </>
          )}

          {dataset && numericColumns.length === 0 && (
            <p className="widget-error">
              No numeric columns detected. Choose a suitable numeric
              column in your dataset.
            </p>
          )}

          {chartType === "SCATTER" && numericColumns.length < 2 && (
            <p className="widget-error">
              Scatter Chart requires at least two numeric columns.
            </p>
          )}

          <label>Chart Color</label>

          <input
            type="color"
            value={configuration.color || "#4F46E5"}
            onChange={(e) =>
              setConfiguration((previous) => ({
                ...previous,
                color: e.target.value,
              }))
            }
          />

          <div className="widget-form-actions">
            <button
              type="submit"
              disabled={
                saving ||
                !selectedDashboard ||
                (["COMBO", "STACKED_BAR"].includes(chartType) &&
                  numericColumns.length < 2) ||
                (chartType === "SCATTER" &&
                  numericColumns.length < 2)
              }
            >
              {saving
                ? "Saving..."
                : editingWidget
                ? "Update Widget"
                : "Create Widget"}
            </button>

            {editingWidget && (
              <button
                type="button"
                className="cancel-widget-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {workspaces.length === 0 && (
          <p>Create a workspace first to manage widgets.</p>
        )}

        {selectedWorkspace && dashboards.length === 0 && (
          <p>
            No dashboards found in this workspace. Create a dashboard first.
          </p>
        )}
      </div>

      <div className="widget-list-section">
        <h3>My Widgets</h3>

        {/* Search, Filter and Sort Controls */}
        <div className="widget-controls">
          <input
            type="text"
            placeholder="Search widgets by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={filterChartType}
            onChange={(e) => setFilterChartType(e.target.value)}
          >
            <option value="ALL">All Chart Types</option>

            {chartTypes.map((chart) => (
              <option key={chart.value} value={chart.value}>
                {chart.label}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="MANUAL">Custom Order (Drag & Drop)</option>
            <option value="NEWEST">Newest First</option>
            <option value="OLDEST">Oldest First</option>
            <option value="TITLE">Title (A-Z)</option>
          </select>
        </div>

        <p className="widget-count">
          Showing {filteredWidgets.length} of {widgets.length} widgets
        </p>

        {loading ? (
          <p>Loading widgets...</p>
        ) : widgets.length === 0 ? (
          <p>No widgets found in this dashboard.</p>
        ) : filteredWidgets.length === 0 ? (
          <p>No widgets match your search or filter.</p>
        ) : (
          <DragDropProvider onDragEnd={handleDragEnd}>
  <div className="widget-list">
    {filteredWidgets.map((widget, index) => (
      <SortableWidget
        key={widget.id}
        widget={widget}
        index={index}
      >
                <h4>{widget.title}</h4>

                <p>Chart Type: {widget.chartType}</p>

                <small>Widget ID: {widget.id}</small>

                <div className="widget-chart-preview">
                  <ChartRenderer
                    chartType={widget.chartType}
                    configuration={getChartConfiguration(widget)}
                  />
                </div>

                <div className="widget-card-actions">
                  <button
                    className="view-widget-btn"
                    onClick={() => handleViewWidget(widget.id)}
                  >
                    View
                  </button>

                  <button
                    className="edit-widget-btn"
                    onClick={() => handleEditWidget(widget)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-widget-btn"
                    onClick={() => handleDeleteWidget(widget)}
                  >
                    Delete
                  </button>
                </div>
                  </SortableWidget>
    ))}
  </div>
</DragDropProvider>
        )}
      </div>

      {viewingWidget && (
        <div className="widget-modal-overlay">
          <div className="widget-modal">
            <button
              className="close-widget-modal"
              onClick={() => setViewingWidget(null)}
            >
              ×
            </button>

            <h2>Widget Details</h2>

            <p>
              <strong>Title:</strong> {viewingWidget.title}
            </p>

            <p>
              <strong>Chart Type:</strong> {viewingWidget.chartType}
            </p>

            <p>
              <strong>Widget ID:</strong> {viewingWidget.id}
            </p>

            <p>
              <strong>Dashboard ID:</strong>{" "}
              {viewingWidget.dashboardId}
            </p>

            <h4>Configuration</h4>

            <pre>
              {JSON.stringify(
                viewingWidget.configuration,
                null,
                2
              )}
            </pre>

            <button
              className="close-widget-details"
              onClick={() => setViewingWidget(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Widgets;
