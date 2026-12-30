
import { useEffect, useState } from "react";
import api from "../services/api";
import "./Dashboards.css";

function Dashboards() {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const [dashboards, setDashboards] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedDashboard, setSelectedDashboard] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Load only the authenticated user's workspaces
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
        }
      } catch (err) {
        console.error("Workspace loading error:", err);
        setError("Unable to load workspaces.");
      }
    };

    fetchWorkspaces();
  }, []);

  // Load dashboards for selected workspace
  useEffect(() => {
    if (!selectedWorkspace) {
      setDashboards([]);
      setSelectedDashboard(null);
      return;
    }

    const fetchDashboards = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/api/dashboards/workspace/${selectedWorkspace}`
        );

        setDashboards(response.data);
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError(
          err.response?.data?.error || "Unable to load dashboards."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboards();
  }, [selectedWorkspace]);

  // Create dashboard
  const handleCreateDashboard = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a dashboard title.");
      return;
    }

    if (!selectedWorkspace) {
      setError("Please select a workspace.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      await api.post("/api/dashboards", {
        title: title.trim(),
        description: description.trim(),
        workspaceId: Number(selectedWorkspace),
      });

      setTitle("");
      setDescription("");

      const response = await api.get(
        `/api/dashboards/workspace/${selectedWorkspace}`
      );

      setDashboards(response.data);
      setSuccess("Dashboard created successfully.");
    } catch (err) {
      console.error("Dashboard creation error:", err);
      setError(
        err.response?.data?.error || "Failed to create dashboard."
      );
    } finally {
      setCreating(false);
    }
  };

  // View dashboard details
  const handleViewDashboard = async (dashboardId) => {
    try {
      setDetailsLoading(true);
      setError("");
      setSelectedDashboard(null);

      const response = await api.get(`/api/dashboards/${dashboardId}`);

      setSelectedDashboard(response.data);
    } catch (err) {
      console.error("Dashboard details error:", err);
      setError(
        err.response?.data?.error || "Unable to load dashboard details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Delete dashboard
  const handleDeleteDashboard = async (dashboard) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${dashboard.title}"?`
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/api/dashboards/${dashboard.id}`);

      setDashboards((previous) =>
        previous.filter((item) => item.id !== dashboard.id)
      );

      if (selectedDashboard?.id === dashboard.id) {
        setSelectedDashboard(null);
      }

      setSuccess("Dashboard deleted successfully.");
    } catch (err) {
      console.error("Dashboard deletion error:", err);
      setError(
        err.response?.data?.error || "Failed to delete dashboard."
      );
    }
  };

  return (
    <div className="dashboards-page">
      <div className="dashboards-header">
        <div>
          <h2>Dashboard Management</h2>
          <p>Create and manage dashboards inside your workspaces.</p>
        </div>
      </div>

      {error && <p className="dashboard-error">{error}</p>}
      {success && <p className="dashboard-success">{success}</p>}

      <div className="dashboard-form-card">
        <h3>Create New Dashboard</h3>

        <form onSubmit={handleCreateDashboard}>
          <label>Workspace</label>

          <select
            value={selectedWorkspace}
            onChange={(e) => setSelectedWorkspace(e.target.value)}
            required
            disabled={workspaces.length === 0}
          >
            <option value="">Select Workspace</option>

            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>

          <label>Dashboard Title</label>

          <input
            type="text"
            placeholder="Enter dashboard title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
            required
          />

          <label>Description</label>

          <textarea
            placeholder="Enter dashboard description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />

          <button
            type="submit"
            disabled={creating || workspaces.length === 0}
          >
            {creating ? "Creating..." : "Create Dashboard"}
          </button>
        </form>

        {workspaces.length === 0 && (
          <p>Create a workspace first to add dashboards.</p>
        )}
      </div>

      <div className="dashboard-list-section">
        <h3>My Dashboards</h3>

        {loading ? (
          <p>Loading dashboards...</p>
        ) : dashboards.length === 0 ? (
          <p>No dashboards found in this workspace.</p>
        ) : (
          <div className="dashboard-list">
            {dashboards.map((dashboard) => (
              <div className="managed-dashboard-card" key={dashboard.id}>
                <h4>{dashboard.title}</h4>

                <p>
                  {dashboard.description || "No description provided."}
                </p>

                <small>Dashboard ID: {dashboard.id}</small>

                <small>
                  Created:{" "}
                  {dashboard.createdAt
                    ? new Date(dashboard.createdAt).toLocaleString()
                    : "N/A"}
                </small>

                <button
                  className="view-dashboard-btn"
                  onClick={() => handleViewDashboard(dashboard.id)}
                >
                  View Details
                </button>

                <button
                  className="delete-dashboard-btn"
                  onClick={() => handleDeleteDashboard(dashboard)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {detailsLoading && <p>Loading dashboard details...</p>}

      {selectedDashboard && (
        <div className="dashboard-modal-overlay">
          <div className="dashboard-modal">
            <button
              className="close-modal-btn"
              onClick={() => setSelectedDashboard(null)}
            >
              ×
            </button>

            <h2>Dashboard Details</h2>

            <p>
              <strong>Title:</strong> {selectedDashboard.title}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {selectedDashboard.description || "No description"}
            </p>

            <p>
              <strong>Dashboard ID:</strong> {selectedDashboard.id}
            </p>

            <p>
              <strong>Workspace ID:</strong> {selectedDashboard.workspaceId}
            </p>

            <p>
              <strong>Created At:</strong>{" "}
              {selectedDashboard.createdAt
                ? new Date(selectedDashboard.createdAt).toLocaleString()
                : "N/A"}
            </p>

            <button
              className="close-details-btn"
              onClick={() => setSelectedDashboard(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboards;
