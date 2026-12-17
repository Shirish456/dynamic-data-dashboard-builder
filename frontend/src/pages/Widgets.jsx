
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import ChartRenderer from "../components/ChartRenderer";
import "./Widgets.css";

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
    color: "#4F46E5",
  });

  const [editingWidget, setEditingWidget] = useState(null);
  const [viewingWidget, setViewingWidget] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  // Use detected columns for dropdowns
  const xAxisOptions =
    categoryColumns.length > 0
      ? categoryColumns
      : dataset?.columns || ["Month", "Category"];

  const yAxisOptions =
    numericColumns.length > 0
      ? numericColumns
      : dataset?.columns || ["Revenue", "Sales"];

  // Automatically select suitable columns after dataset upload
  useEffect(() => {
    if (!dataset?.columns?.length) return;

    setConfiguration((previous) => ({
      ...previous,

      xAxis: xAxisOptions.includes(previous.xAxis)
        ? previous.xAxis
        : xAxisOptions[0],

      yAxis: yAxisOptions.includes(previous.yAxis)
        ? previous.yAxis
        : yAxisOptions[0],
    }));
  }, [dataset, xAxisOptions, yAxisOptions]);

  // Load workspaces
  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const response = await api.get("/api/workspaces/owner/8");
        setWorkspaces(response.data);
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
      xAxis: xAxisOptions[0] || "Month",
      yAxis: yAxisOptions[0] || "Revenue",
      color: "#4F46E5",
    });

    setEditingWidget(null);
  };

  // Create or update widget
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !selectedDashboard) {
      setError("Enter a title and select a dashboard.");
      return;
    }

    const payload = {
      title: title.trim(),
      chartType,
      configuration,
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

  // Combine saved widget configuration with currently uploaded data
  const getChartConfiguration = (widget) => ({
    ...(widget.configuration || {}),
    data: dataset?.rows || widget.configuration?.data,
  });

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
            <option value="BAR">Bar Chart</option>
            <option value="LINE">Line Chart</option>
            <option value="PIE">Pie Chart</option>
          </select>

          <label>X-Axis / Category</label>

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

          {dataset && numericColumns.length === 0 && (
            <p className="widget-error">
              No numeric columns detected. Choose a suitable numeric
              column in your dataset.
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
              disabled={saving || !selectedDashboard}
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

        {loading ? (
          <p>Loading widgets...</p>
        ) : widgets.length === 0 ? (
          <p>No widgets found in this dashboard.</p>
        ) : (
          <div className="widget-list">
            {widgets.map((widget) => (
              <div className="managed-widget-card" key={widget.id}>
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
              </div>
            ))}
          </div>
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
