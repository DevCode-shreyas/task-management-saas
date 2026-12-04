"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/tasks`);

      if (!response.ok) {
        throw new Error("Unable to fetch tasks");
      }

      const data = await response.json();

      setError("");
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadInitialTasks() {
      try {
        const response = await fetch(`${API_URL}/tasks`);

        if (!response.ok) {
          throw new Error("Unable to fetch tasks");
        }

        const data = await response.json();

        if (!ignore) {
          setError("");
          setTasks(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadInitialTasks();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleCreateTask(event) {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          status,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to create task");
      }

      setTitle("");
      setDescription("");
      setStatus("todo");

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(task) {
    setEditingTask({
      id: task.id,
      title: task.title,
      description: task.description || "",
      status: task.status,
    });
  }

  async function handleUpdateTask(event) {
    event.preventDefault();

    if (!editingTask.title.trim()) return;

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/tasks/${editingTask.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editingTask.title.trim(),
          description: editingTask.description.trim(),
          status: editingTask.status,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to update task");
      }

      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(task, newStatus) {
    try {
      setError("");

      const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to update task status");
      }

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(task) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`,
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete task");
      }

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredTasks =
    filter === "all" ? tasks : tasks.filter((task) => task.status === filter);

  const completed = tasks.filter((task) => task.status === "completed").length;

  const inProgress = tasks.filter(
    (task) => task.status === "in-progress",
  ).length;

  const todo = tasks.filter((task) => task.status === "todo").length;

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <span>TaskFlow</span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <div className="nav-item active">
          <span>▦</span> Overview
        </div>

        <div className="nav-item">
          <span>✓</span> My Tasks
        </div>

        <div className="nav-item">
          <span>⚙</span> Settings
        </div>

        <div className="sidebar-bottom">
          <div className="avatar">SB</div>
          <div>
            <strong>Workspace</strong>
            <small>Personal account</small>
          </div>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Overview</span>
            <h1>My Dashboard</h1>
          </div>
          <div className="profile">SB</div>
        </header>

        <section className="welcome">
          <div>
            <h2>Welcome back!</h2>
            <p>Here&apos;s what&apos;s happening with your tasks today.</p>
          </div>

          <span className="date-label">
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </section>

        <section className="stats-grid">
          <StatCard label="Total Tasks" value={tasks.length} symbol="▦" />
          <StatCard label="To Do" value={todo} symbol="○" />
          <StatCard label="In Progress" value={inProgress} symbol="◷" />
          <StatCard label="Completed" value={completed} symbol="✓" />
        </section>

        {error && <div className="error-message">{error}</div>}

        <section className="content-grid">
          <div className="panel task-panel">
            <div className="panel-heading">
              <div>
                <h3>Your Tasks</h3>
                <p>Manage and track your work</p>
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="filter-select"
              >
                <option value="all">All tasks</option>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {loading ? (
              <p className="empty-state">Loading tasks...</p>
            ) : filteredTasks.length === 0 ? (
              <p className="empty-state">
                No tasks found. Create your first task!
              </p>
            ) : (
              <div className="task-list">
                {filteredTasks.map((task) => (
                  <div className="task-item" key={task.id}>
                    <div className="task-info">
                      <strong>{task.title}</strong>
                      <p>{task.description || "No description provided"}</p>

                      <select
                        className="task-status-select"
                        value={task.status}
                        onChange={(event) =>
                          handleStatusChange(task, event.target.value)
                        }
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>

                    <div className="task-actions">
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => startEditing(task)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => handleDeleteTask(task)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel create-panel">
            {editingTask ? (
              <>
                <div className="panel-heading">
                  <div>
                    <h3>Edit Task</h3>
                    <p>Update your task details</p>
                  </div>
                </div>

                <form onSubmit={handleUpdateTask}>
                  <label htmlFor="edit-title">Task title</label>
                  <input
                    id="edit-title"
                    value={editingTask.title}
                    onChange={(event) =>
                      setEditingTask({
                        ...editingTask,
                        title: event.target.value,
                      })
                    }
                    required
                  />

                  <label htmlFor="edit-description">Description</label>
                  <textarea
                    id="edit-description"
                    rows={4}
                    value={editingTask.description}
                    onChange={(event) =>
                      setEditingTask({
                        ...editingTask,
                        description: event.target.value,
                      })
                    }
                  />

                  <label htmlFor="edit-status">Status</label>
                  <select
                    id="edit-status"
                    value={editingTask.status}
                    onChange={(event) =>
                      setEditingTask({
                        ...editingTask,
                        status: event.target.value,
                      })
                    }
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>

                  <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => setEditingTask(null)}
                  >
                    Cancel
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="panel-heading">
                  <div>
                    <h3>Create a Task</h3>
                    <p>Add something to your workspace</p>
                  </div>
                </div>

                <form onSubmit={handleCreateTask}>
                  <label htmlFor="title">Task title</label>
                  <input
                    id="title"
                    type="text"
                    placeholder="e.g. Learn Docker"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                  />

                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    placeholder="What needs to be done?"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    rows={4}
                  />

                  <label htmlFor="status">Initial status</label>
                  <select
                    id="status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>

                  <button type="submit" disabled={saving}>
                    {saving ? "Creating..." : "+ Create Task"}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

function StatCard({ label, value, symbol }) {
  return (
    <div className="stat-card">
      <div className="stat-symbol">{symbol}</div>
      <p>{label}</p>
      <h2>{value}</h2>
    </div>
  );
}
