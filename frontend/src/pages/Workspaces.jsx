
import { useEffect, useState } from "react";
import api from "../services/api";
import "./Workspaces.css";

function Workspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchWorkspaces = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/workspaces/owner");
      setWorkspaces(response.data);
    } catch (err) {
      console.error("Error fetching workspaces:", err);
      setError("Unable to load workspaces.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();

    if (!workspaceName.trim()) {
      setError("Please enter a workspace name.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      await api.post("/api/workspaces", {
        name: workspaceName.trim(),
      });

      setWorkspaceName("");
      setShowForm(false);

      await fetchWorkspaces();
    } catch (err) {
      console.error("Workspace creation error:", err);
      setError(
        err.response?.data?.error ||
        "Failed to create workspace."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteWorkspace = async (workspace) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${workspace.name}?`
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await api.delete(`/api/workspaces/${workspace.id}`);
      await fetchWorkspaces();
    } catch (err) {
      console.error("Workspace deletion error:", err);
      setError(
        err.response?.data?.error ||
        "Failed to delete workspace."
      );
    }
  };

  return (
    <div className="workspaces-page">
      <div className="workspaces-header">
        <div>
          <h2>My Workspaces</h2>
          <p>Manage all your workspaces here.</p>
        </div>

        <button
          className="create-workspace-btn"
          onClick={() => {
            setError("");
            setShowForm(!showForm);
          }}
        >
          + Create Workspace
        </button>
      </div>

      {showForm && (
        <div className="workspace-form-card">
          <h3>Create New Workspace</h3>

          <form onSubmit={handleCreateWorkspace}>
            <input
              type="text"
              placeholder="Enter workspace name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              maxLength={150}
              required
            />

            <div className="workspace-form-actions">
              <button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create"}
              </button>

              <button
                type="button"
                className="cancel-workspace-btn"
                onClick={() => {
                  setShowForm(false);
                  setWorkspaceName("");
                  setError("");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {error && <p className="workspace-error">{error}</p>}

      {loading ? (
        <p>Loading workspaces...</p>
      ) : (
        <div className="workspace-list">
          {workspaces.length === 0 ? (
            <p>No workspaces found. Create your first workspace.</p>
          ) : (
            workspaces.map((workspace) => (
              <div className="workspace-card" key={workspace.id}>
                <h3>{workspace.name}</h3>

                <p>Workspace ID: {workspace.id}</p>

                <p>
                  Created:{" "}
                  {new Date(workspace.createdAt).toLocaleString()}
                </p>

                <button
                  className="delete-workspace-btn"
                  onClick={() => handleDeleteWorkspace(workspace)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Workspaces;
