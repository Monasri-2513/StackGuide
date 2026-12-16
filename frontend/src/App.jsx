
import React, { useEffect, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:5000/api";
const AUTH_API = `${API_BASE}/auth`;
const PROJECT_API = `${API_BASE}/projects`;
const DOCUMENT_API = `${API_BASE}/documents`;

const emptyProject = {
  name: "",
  description: "",
  status: "Planning",
  owner: "",
  technologies: "",
};

const emptyDocument = {
  title: "",
  category: "Setup Guide",
  content: "",
  project: "",
};

async function apiFetch(url, options = {}) {
  const token = localStorage.getItem("stackguide_token");

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(url, { ...options, headers });
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("stackguide_token");
      window.dispatchEvent(new Event("stackguide-session-expired"));
    }
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const endpoint = mode === "register" ? "register" : "login";
      const body =
        mode === "register"
          ? { name, email, password }
          : { email, password };

      const result = await fetch(`${AUTH_API}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await result.json();

      if (!result.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      onLogin(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">StackGuide</div>
        <p className="auth-subtitle">Engineering Knowledge & Handover Hub</p>

        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-description">
          {mode === "login"
            ? "Sign in to access your engineering workspace."
            : "Create an account to start managing your projects."}
        </p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={submit} className="auth-form">
          {mode === "register" && (
            <>
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                maxLength={80}
              />
            </>
          )}

          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            maxLength={128}
            required
          />

          <button className="primary-button auth-submit" disabled={busy}>
            {busy
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Register" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("stackguide_token") || ""
  );
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [projects, setProjects] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [page, setPage] = useState("Dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState(emptyProject);

  const [showDocumentForm, setShowDocumentForm] = useState(false);
  const [editingDocumentId, setEditingDocumentId] = useState(null);
  const [documentForm, setDocumentForm] = useState(emptyDocument);

  const [selectedDocument, setSelectedDocument] = useState(null);

  const [saving, setSaving] = useState(false);

  function handleLogin(newToken, newUser) {
    localStorage.setItem("stackguide_token", newToken);
    setToken(newToken);
    setUser(newUser);
    setError("");
  }

  function logout() {
    localStorage.removeItem("stackguide_token");
    setToken("");
    setUser(null);
    setProjects([]);
    setDocuments([]);
    setSelectedDocument(null);
    setPage("Dashboard");
    setError("");
  }

  useEffect(() => {
    function handleExpiredSession() {
      logout();
    }

    window.addEventListener(
      "stackguide-session-expired",
      handleExpiredSession
    );

    return () => {
      window.removeEventListener(
        "stackguide-session-expired",
        handleExpiredSession
      );
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const result = await apiFetch(`${AUTH_API}/me`);
        if (active) setUser(result.user);
      } catch {
        if (active) {
          localStorage.removeItem("stackguide_token");
          setToken("");
          setUser(null);
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [token]);

  async function loadProjects() {
    const data = await apiFetch(PROJECT_API);
    setProjects(data);
  }

  async function loadDocuments() {
    const data = await apiFetch(DOCUMENT_API);
    setDocuments(data);
  }

  async function refreshData() {
    setLoading(true);
    setError("");

    try {
      await Promise.all([loadProjects(), loadDocuments()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token && user) refreshData();
  }, [token, user]);

  function navigate(item) {
    setPage(item);
    setSearch("");
    setError("");
    setShowProjectForm(false);
    setShowDocumentForm(false);
    setSelectedDocument(null);
  }

  // PROJECT FUNCTIONS

  function openAddProject() {
    setEditingProjectId(null);
    setProjectForm(emptyProject);
    setShowProjectForm(true);
    setShowDocumentForm(false);
    setPage("Projects");
  }

  function openEditProject(project) {
    setEditingProjectId(project._id);
    setProjectForm({
      name: project.name,
      description: project.description,
      status: project.status,
      owner: project.owner,
      technologies: (project.technologies || []).join(", "),
    });
    setShowProjectForm(true);
    setShowDocumentForm(false);
  }

  async function saveProject(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const data = {
      ...projectForm,
      technologies: projectForm.technologies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      await apiFetch(
        editingProjectId
          ? `${PROJECT_API}/${editingProjectId}`
          : PROJECT_API,
        {
          method: editingProjectId ? "PUT" : "POST",
          body: JSON.stringify(data),
        }
      );

      setShowProjectForm(false);
      setProjectForm(emptyProject);
      setEditingProjectId(null);
      await loadProjects();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(id) {
    if (!window.confirm("Delete this project and its documents?")) return;

    try {
      await apiFetch(`${PROJECT_API}/${id}`, { method: "DELETE" });
      await refreshData();
    } catch (err) {
      setError(err.message);
    }
  }

  // DOCUMENTATION FUNCTIONS

  function openAddDocument() {
    setEditingDocumentId(null);
    setDocumentForm({
      ...emptyDocument,
      project: projects[0]?._id || "",
    });
    setShowDocumentForm(true);
    setShowProjectForm(false);
    setSelectedDocument(null);
  }

  function openEditDocument(document) {
    setEditingDocumentId(document._id);
    setDocumentForm({
      title: document.title,
      category: document.category,
      content: document.content,
      project: document.project?._id || document.project,
    });
    setShowDocumentForm(true);
    setShowProjectForm(false);
    setSelectedDocument(null);
  }

  function openViewDocument(document) {
    setSelectedDocument(document);
    setShowDocumentForm(false);
    setShowProjectForm(false);
  }

  async function saveDocument(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await apiFetch(
        editingDocumentId
          ? `${DOCUMENT_API}/${editingDocumentId}`
          : DOCUMENT_API,
        {
          method: editingDocumentId ? "PUT" : "POST",
          body: JSON.stringify(documentForm),
        }
      );

      setShowDocumentForm(false);
      setDocumentForm(emptyDocument);
      setEditingDocumentId(null);
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteDocument(id) {
    if (!window.confirm("Delete this document permanently?")) return;

    try {
      await apiFetch(`${DOCUMENT_API}/${id}`, { method: "DELETE" });
      setSelectedDocument(null);
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredProjects = projects.filter((project) =>
    [
      project.name,
      project.description,
      project.owner,
      ...(project.technologies || []),
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredDocuments = documents.filter((document) =>
    [
      document.title,
      document.category,
      document.content,
      document.project?.name || "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const technologies = [
    ...new Set(projects.flatMap((project) => project.technologies || [])),
  ];

  const navigation = [
    "Dashboard",
    "Projects",
    "Documentation",
    "Dependencies",
    "Team Ownership",
  ];

  if (authChecking) {
    return <div className="auth-loading">Checking your session...</div>;
  }

  if (!token || !user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>StackGuide</h2>
        <p className="sidebar-subtitle">Engineering Hub</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item}
              className={`nav-item ${page === item ? "active" : ""}`}
              onClick={() => navigate(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-user">
          <span>Signed in as</span>
          <strong>{user.name}</strong>
          <button className="logout-button" onClick={logout}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p>Manage your engineering knowledge in one place.</p>
          </div>
          <div className="profile">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
        </header>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <p>Loading StackGuide...</p>
        ) : (
          <>
            {page === "Dashboard" && (
              <>
                <section className="welcome">
                  <h2>Welcome to StackGuide 👋</h2>
                  <p>
                    Keep your engineering projects, documentation and
                    technical knowledge organized in one place.
                  </p>
                  <button className="primary-button" onClick={openAddProject}>
                    + Add New Project
                  </button>
                </section>

                <section className="stats">
                  <div className="stat-card">
                    <span>Total Projects</span>
                    <h2>{projects.length}</h2>
                  </div>
                  <div className="stat-card">
                    <span>In Progress</span>
                    <h2>
                      {projects.filter((p) => p.status === "In Progress").length}
                    </h2>
                  </div>
                  <div className="stat-card">
                    <span>Completed</span>
                    <h2>
                      {projects.filter((p) => p.status === "Completed").length}
                    </h2>
                  </div>
                  <div className="stat-card">
                    <span>Documents</span>
                    <h2>{documents.length}</h2>
                  </div>
                </section>

                <section className="projects-section">
                  <div className="section-heading">
                    <div>
                      <h2>Recent Projects</h2>
                      <p>Your projects stored in MongoDB.</p>
                    </div>
                    <button
                      className="secondary-button"
                      onClick={() => navigate("Projects")}
                    >
                      View All
                    </button>
                  </div>

                  <ProjectList
                    projects={projects.slice(0, 3)}
                    onEdit={openEditProject}
                    onDelete={deleteProject}
                  />
                </section>
              </>
            )}

            {page === "Projects" && (
              <section className="projects-section">
                <div className="section-heading">
                  <div>
                    <h2>Project Directory</h2>
                    <p>Create, search and manage engineering projects.</p>
                  </div>
                  <button className="primary-button" onClick={openAddProject}>
                    + Add Project
                  </button>
                </div>

                <input
                  className="search-input"
                  placeholder="Search projects, owners or technologies..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {showProjectForm && (
                  <form className="project-form" onSubmit={saveProject}>
                    <h2>
                      {editingProjectId ? "Edit Project" : "Create New Project"}
                    </h2>

                    <label>Project Name</label>
                    <input
                      required
                      value={projectForm.name}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, name: e.target.value })
                      }
                      placeholder="Enter project name"
                    />

                    <label>Description</label>
                    <textarea
                      required
                      value={projectForm.description}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          description: e.target.value,
                        })
                      }
                      placeholder="Describe the project"
                    />

                    <label>Project Owner</label>
                    <input
                      required
                      value={projectForm.owner}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, owner: e.target.value })
                      }
                      placeholder="Enter owner name"
                    />

                    <label>Status</label>
                    <select
                      value={projectForm.status}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, status: e.target.value })
                      }
                    >
                      <option>Planning</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                    <label>Technologies (comma separated)</label>
                    <input
                      value={projectForm.technologies}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          technologies: e.target.value,
                        })
                      }
                      placeholder="React, Node.js, MongoDB"
                    />

                    <div className="form-actions">
                      <button className="primary-button" disabled={saving}>
                        {saving ? "Saving..." : "Save Project"}
                      </button>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setShowProjectForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <ProjectList
                  projects={filteredProjects}
                  onEdit={openEditProject}
                  onDelete={deleteProject}
                />
              </section>
            )}

            {page === "Documentation" && (
              <section className="info-section">
                <div className="section-heading">
                  <div>
                    <h2>Technical Documentation</h2>
                    <p>
                      Store setup guides, architecture notes, API references
                      and project handover information.
                    </p>
                  </div>
                  <button
                    className="primary-button"
                    onClick={openAddDocument}
                    disabled={projects.length === 0}
                  >
                    + Add Document
                  </button>
                </div>

                {projects.length === 0 && (
                  <p>Create a project before adding documentation.</p>
                )}

                <input
                  className="search-input"
                  placeholder="Search documents..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {showDocumentForm && (
                  <form className="project-form" onSubmit={saveDocument}>
                    <h2>
                      {editingDocumentId ? "Edit Document" : "Create Document"}
                    </h2>

                    <label>Document Title</label>
                    <input
                      required
                      value={documentForm.title}
                      onChange={(e) =>
                        setDocumentForm({
                          ...documentForm,
                          title: e.target.value,
                        })
                      }
                      placeholder="Backend Setup Guide"
                    />

                    <label>Project</label>
                    <select
                      required
                      value={documentForm.project}
                      onChange={(e) =>
                        setDocumentForm({
                          ...documentForm,
                          project: e.target.value,
                        })
                      }
                    >
                      <option value="">Select a project</option>
                      {projects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.name}
                        </option>
                      ))}
                    </select>

                    <label>Category</label>
                    <select
                      value={documentForm.category}
                      onChange={(e) =>
                        setDocumentForm({
                          ...documentForm,
                          category: e.target.value,
                        })
                      }
                    >
                      <option>Setup Guide</option>
                      <option>Architecture</option>
                      <option>API Reference</option>
                      <option>Deployment</option>
                      <option>Handover</option>
                      <option>Other</option>
                    </select>

                    <label>Document Content</label>
                    <textarea
                      required
                      rows="8"
                      value={documentForm.content}
                      onChange={(e) =>
                        setDocumentForm({
                          ...documentForm,
                          content: e.target.value,
                        })
                      }
                      placeholder="Write technical instructions, setup steps, API details or handover notes..."
                    />

                    <div className="form-actions">
                      <button className="primary-button" disabled={saving}>
                        {saving
                          ? "Saving..."
                          : editingDocumentId
                            ? "Update Document"
                            : "Save Document"}
                      </button>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setShowDocumentForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {filteredDocuments.length === 0 ? (
                  <div className="empty-state">
                    No documents found. Create your first technical document.
                  </div>
                ) : (
                  <div className="document-grid">
                    {filteredDocuments.map((document) => (
                      <article className="document-card" key={document._id}>
                        <span className="document-category">
                          {document.category}
                        </span>

                        <h3>{document.title}</h3>

                        <p className="document-project">
                          Project: {document.project?.name || "Project"}
                        </p>

                        <p className="document-content">
                          {document.content}
                        </p>

                        <div className="card-actions">
                          <button
                            className="primary-button"
                            onClick={() => openViewDocument(document)}
                          >
                            View
                          </button>

                          <button
                            className="edit-button"
                            onClick={() => openEditDocument(document)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => deleteDocument(document._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {selectedDocument && (
                  <div
                    role="presentation"
                    onClick={() => setSelectedDocument(null)}
                    style={{
                      position: "fixed",
                      inset: 0,
                      zIndex: 1000,
                      background: "rgba(15, 23, 42, 0.68)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "20px",
                    }}
                  >
                    <section
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="document-view-title"
                      onClick={(event) => event.stopPropagation()}
                      style={{
                        width: "100%",
                        maxWidth: "850px",
                        maxHeight: "90vh",
                        overflowY: "auto",
                        background: "#ffffff",
                        borderRadius: "14px",
                        padding: "30px",
                        boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
                        color: "#1e293b",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: "16px",
                          marginBottom: "20px",
                        }}
                      >
                        <div>
                          <span className="document-category">
                            {selectedDocument.category}
                          </span>

                          <h2
                            id="document-view-title"
                            style={{
                              margin: "12px 0",
                              fontSize: "25px",
                              color: "#172554",
                            }}
                          >
                            {selectedDocument.title}
                          </h2>

                          <p style={{ color: "#64748b", margin: 0 }}>
                            Project:{" "}
                            {selectedDocument.project?.name || "Project"}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedDocument(null)}
                          aria-label="Close document"
                          style={{
                            border: "none",
                            borderRadius: "8px",
                            background: "#f1f5f9",
                            color: "#334155",
                            fontSize: "22px",
                            width: "38px",
                            height: "38px",
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                        >
                          ×
                        </button>
                      </div>

                      <div
                        style={{
                          borderTop: "1px solid #e2e8f0",
                          paddingTop: "22px",
                          color: "#334155",
                          fontSize: "15px",
                          lineHeight: "1.8",
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {selectedDocument.content}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: "12px",
                          marginTop: "28px",
                          borderTop: "1px solid #e2e8f0",
                          paddingTop: "18px",
                        }}
                      >
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => openEditDocument(selectedDocument)}
                        >
                          Edit Document
                        </button>

                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => setSelectedDocument(null)}
                        >
                          Close
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </section>
            )}

            {page === "Dependencies" && (
              <section className="info-section">
                <h2>Technology & Dependencies</h2>
                <p>Technologies registered across your projects.</p>

                <div className="technology-list">
                  {technologies.length === 0 ? (
                    <p>No technologies added yet.</p>
                  ) : (
                    technologies.map((tech) => (
                      <span className="technology-tag" key={tech}>
                        {tech}
                      </span>
                    ))
                  )}
                </div>

                <div className="ownership-list">
                  {projects.map((project) => (
                    <div className="ownership-card" key={project._id}>
                      <div>
                        <strong>{project.name}</strong>
                        <p>{(project.technologies || []).join(", ")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {page === "Team Ownership" && (
              <section className="info-section">
                <h2>Team Ownership</h2>
                <p>See who is responsible for each engineering project.</p>

                <div className="ownership-list">
                  {projects.length === 0 ? (
                    <p>No project owners found.</p>
                  ) : (
                    projects.map((project) => (
                      <div className="ownership-card" key={project._id}>
                        <div>
                          <strong>{project.name}</strong>
                          <p>Owner: {project.owner}</p>
                        </div>
                        <span className="status">{project.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function ProjectList({ projects, onEdit, onDelete }) {
  if (projects.length === 0) {
    return <div className="empty-state">No projects found.</div>;
  }

  return (
    <div className="project-grid">
      {projects.map((project) => (
        <article className="project-card" key={project._id}>
          <div className="project-card-top">
            <h3>{project.name}</h3>
            <span className="status">{project.status}</span>
          </div>

          <p>{project.description}</p>

          <div className="technologies">
            {(project.technologies || []).map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>

          <div className="project-owner">
            Project owner: <strong>{project.owner}</strong>
          </div>

          <div className="card-actions">
            <button className="edit-button" onClick={() => onEdit(project)}>
              Edit
            </button>
            <button
              className="delete-button"
              onClick={() => onDelete(project._id)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

export default App;
