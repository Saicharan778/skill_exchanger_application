import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowLeftRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { adminApi } from "./adminApi";
import "./admin.css";
import "./admin-live.css";

const nav = [
  ["Overview", "/admin", LayoutDashboard],
  ["Users", "/admin/users", Users],
  ["Skills", "/admin/skills", Sparkles],
  ["Exchange requests", "/admin/requests", ArrowLeftRight],
  ["Sessions", "/admin/sessions", CalendarDays],
  ["Reviews", "/admin/reviews", Star],
  ["Reports", "/admin/reports", Flag],
  ["Audit logs", "/admin/audit-logs", ClipboardList],
];
const pageConfig = {
  users: {
    title: "User management",
    description: "Search and review member accounts.",
    search: "Search username, name or email",
    filters: ["all", "active", "inactive"],
  },
  skills: {
    title: "Skill management",
    description: "Manage platform skill records.",
    search: "Search skill or category",
    filters: ["all", "active", "inactive"],
  },
  requests: {
    title: "Exchange requests",
    description: "Monitor peer-to-peer exchange activity.",
    search: "Search users, skills or message",
    filters: ["all", "PENDING", "ACCEPTED", "REJECTED", "CANCELLED"],
  },
  sessions: {
    title: "Session management",
    description: "Monitor scheduled and completed sessions.",
    search: "Search teacher, learner or skill",
    filters: ["all", "SCHEDULED", "COMPLETED", "CANCELLED"],
  },
  reviews: {
    title: "Review moderation",
    description: "Review feedback and moderate inappropriate content.",
    search: "Search reviewer, receiver or comment",
    filters: ["all", "VISIBLE", "HIDDEN"],
  },
  reports: {
    title: "Report management",
    description: "Investigate reports and manage platform safety.",
    search: "Search report description or user",
    filters: ["all", "PENDING", "UNDER_REVIEW", "RESOLVED", "DISMISSED"],
  },
  audit: {
    title: "Audit logs",
    description: "Read-only history of administrator activity.",
    search: "Search activity, actor or record",
    filters: ["all"],
  },
};
const formatDate = (value) => (value ? new Date(value).toLocaleString() : "—");
const person = (value) =>
  value?.fullName || value?.username || value?.email || "—";
const idOf = (value) => value?._id || value?.id || "—";
const statusLabel = (value) => String(value ?? "—").replaceAll("_", " ");

function Status({ value }) {
  const key = String(value || "unknown")
    .toLowerCase()
    .replaceAll("_", "-");
  return <span className={`live-status ${key}`}>{statusLabel(value)}</span>;
}
function Modal({ title, onClose, children, footer }) {
  return (
    <div
      className="live-modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section className="live-modal">
        <header>
          <h2>{title}</h2>
          <button
            className="live-icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </header>
        <div className="live-modal-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </section>
    </div>
  );
}
function Field({ label, children }) {
  return (
    <label className="live-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function AdminPanel() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [priority, setPriority] = useState("");
  const [targetType, setTargetType] = useState("");
  const [upcoming, setUpcoming] = useState(false);
  const [page, setPage] = useState(1);
  const [payload, setPayload] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const role = String(user?.role || user?.user?.role || "").toUpperCase();
  const section =
    location.pathname.split("/")[2] === "audit-logs"
      ? "audit"
      : location.pathname.split("/")[2] || "dashboard";
  const config = pageConfig[section];

  const load = useCallback(async () => {
    if (!config && section !== "dashboard") return;
    setLoading(true);
    setError("");
    try {
      const params = {
        page,
        limit: 10,
        search: search.trim() || undefined,
        startDate: dateFrom || undefined,
        endDate: dateTo || undefined,
      };
      if (section === "reports") {
        params.priority = priority || undefined;
        params.targetType = targetType || undefined;
      }
      let result;
      if (section === "dashboard") {
        result = await adminApi.dashboard();
      } else if (section === "users") {
        result = await adminApi.users({
          ...params,
          status: filter === "all" ? undefined : filter,
        });
      } else if (section === "skills") {
        result = await adminApi.skills({ ...params, status: filter });
      } else if (section === "requests") {
        result = await adminApi.exchangeRequests({
          ...params,
          status: filter === "all" ? undefined : filter,
        });
      } else if (section === "sessions") {
        result = await adminApi.sessions({
          ...params,
          status: filter === "all" ? undefined : filter,
          upcoming: upcoming ? "true" : undefined,
        });
        const summary = await adminApi.sessionStatistics();
        setStats(summary);
      } else if (section === "reviews") {
        result = await adminApi.reviews({
          ...params,
          moderationStatus: filter === "all" ? undefined : filter,
        });
        const summary = await adminApi.reviewStatistics();
        setStats(summary);
      } else if (section === "reports") {
        result = await adminApi.reports({
          ...params,
          status: filter === "all" ? undefined : filter,
        });
        const summary = await adminApi.reportStatistics();
        setStats(summary);
      } else {
        result = await adminApi.auditLogs(params);
      }
      setPayload(result);
    } catch (err) {
      setPayload(null);
      setError(err?.message || "Unable to load this section.");
    } finally {
      setLoading(false);
    }
  }, [section, config, page, search, filter, refreshKey]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);
  useEffect(() => {
    setPage(1);
    setSearch("");
    setFilter("all");
    setDateFrom("");
    setDateTo("");
    setPriority("");
    setTargetType("");
    setUpcoming(false);
    setPayload(null);
    setStats(null);
  }, [section]);

  if (role && role !== "ADMIN") return <Navigate to="/dashboard" replace />;
  const logout = async () => {
    await signOut();
    navigate("/signin", { replace: true });
  };
  const announce = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  };
  const list = useMemo(() => {
    if (!payload) return [];
    return (
      payload.users ||
      payload.skills ||
      payload.requests ||
      payload.sessions ||
      payload.reviews ||
      payload.reports ||
      payload.auditLogs ||
      []
    );
  }, [payload]);
  const pagination = payload?.pagination || {};
  const total =
    pagination.totalUsers ??
    pagination.totalSkills ??
    pagination.totalRequests ??
    pagination.totalSessions ??
    pagination.totalReviews ??
    pagination.totalReports ??
    pagination.totalLogs ??
    list.length;

  const openDetails = async (row, kind = section) => {
    const id = idOf(row);
    setBusy(true);
    try {
      let result = row;
      if (kind === "requests")
        result = (await adminApi.exchangeRequest(id)).request;
      if (kind === "sessions") result = (await adminApi.session(id)).session;
      if (kind === "reviews") result = (await adminApi.review(id)).review;
      if (kind === "reports") result = (await adminApi.report(id)).report;
      if (kind === "users") result = (await adminApi.user(id)).user;
      setModal({ type: "details", row: result, kind });
    } catch (err) {
      announce(err.message || "Could not load details.");
    } finally {
      setBusy(false);
    }
  };

  const perform = async (action, row) => {
    setBusy(true);
    try {
      if (action === "skill-toggle")
        await adminApi.updateSkillStatus(idOf(row), !row.isActive);
      if (action === "review-restore") await adminApi.restoreReview(idOf(row));
      if (action === "report-assign") await adminApi.assignReport(idOf(row));
      if (action === "report-priority")
        await adminApi.updateReportPriority(idOf(row), form.priority);
      if (action === "report-status")
        await adminApi.updateReportStatus(
          idOf(row),
          form.status,
          form.adminNotes || "",
        );
      if (action === "review-hide")
        await adminApi.hideReview(idOf(row), form.moderationReason);
      announce("Changes saved successfully.");
      setModal(null);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      announce(err.message || "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  const openAction = (type, row) => {
    setForm({
      priority: row.priority || "MEDIUM",
      status: row.status || "UNDER_REVIEW",
      adminNotes: row.adminNotes || "",
      moderationReason: "",
    });
    setModal({ type, row, kind: section });
  };

  const renderDashboard = () => {
    const data =
      payload?.stats ||
      payload?.overview?.stats ||
      payload?.overview ||
      payload?.dashboard ||
      payload ||
      {};

    const metrics = [
      ["Total users", data.users?.total ?? data.totalUsers ?? "—", Users],
      ["Active users", data.users?.active ?? data.activeUsers ?? "—", Activity],
      ["Total skills", data.skills?.total ?? data.totalSkills ?? "—", BookOpen],
      [
        "Exchange requests",
        data.exchangeRequests?.total ?? data.totalExchangeRequests ?? "—",
        ArrowLeftRight,
      ],
      [
        "Total sessions",
        data.sessions?.total ?? data.totalSessions ?? "—",
        CalendarDays,
      ],
      [
        "Average rating",
        data.reviews?.averageRating ?? data.averageRating ?? "—",
        Star,
      ],
    ];

    return (
      <>
        <div className="live-heading">
          <div>
            <span className="live-eyebrow">PLATFORM OVERVIEW</span>
            <h1>Dashboard</h1>
            <p>Monitor your Skill Exchanger platform at a glance.</p>
          </div>

          <button
            className="live-button secondary"
            onClick={() => setRefreshKey((v) => v + 1)}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="live-stat-grid">
          {metrics.map(([label, value, Icon]) => (
            <article className="live-stat" key={label}>
              <span className="live-stat-icon">
                <Icon size={19} />
              </span>

              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </div>

        <section className="live-panel">
          <h2>Platform statistics</h2>

          <div className="live-summary-strip">
            <div>
              <span>Active users</span>
              <b>{data.users?.active ?? 0}</b>
            </div>

            <div>
              <span>Inactive users</span>
              <b>{data.users?.inactive ?? 0}</b>
            </div>

            <div>
              <span>Active skills</span>
              <b>{data.skills?.active ?? 0}</b>
            </div>

            <div>
              <span>Inactive skills</span>
              <b>{data.skills?.inactive ?? 0}</b>
            </div>
          </div>
        </section>
      </>
    );
  };

  const renderCell = (row, key) => {
    const value = key.split(".").reduce((obj, part) => obj?.[part], row);
    if (["isActive"].includes(key))
      return <Status value={value ? "ACTIVE" : "INACTIVE"} />;
    if (["status", "priority", "moderationStatus"].includes(key))
      return <Status value={value} />;
    if (
      key.toLowerCase().includes("date") ||
      ["createdAt", "scheduledAt", "updatedAt"].includes(key)
    )
      return formatDate(value);
    if (key === "rating")
      return <span className="live-rating">★ {value ?? "—"}</span>;
    if (typeof value === "object" && value !== null) return person(value);
    return value ?? "—";
  };

  const columns =
    {
      users: [
        ["User", "fullName"],
        ["Username", "username"],
        ["Email", "email"],
        ["Status", "isActive"],
        ["Joined", "createdAt"],
      ],
      skills: [
        ["Skill", "name"],
        ["Category", "category"],
        ["Created by", "createdBy"],
        ["Status", "isActive"],
        ["Created", "createdAt"],
      ],
      requests: [
        ["Sender", "sender"],
        ["Receiver", "receiver"],
        ["Skill offered", "skillToTeach"],
        ["Skill requested", "skillToLearn"],
        ["Status", "status"],
        ["Created", "createdAt"],
      ],
      sessions: [
        ["Teacher", "teacher"],
        ["Learner", "learner"],
        ["Skill", "skill"],
        ["Scheduled", "scheduledAt"],
        ["Duration", "duration"],
        ["Status", "status"],
      ],
      reviews: [
        ["Reviewer", "reviewer"],
        ["Review receiver", "reviewee"],
        ["Rating", "rating"],
        ["Comment", "comment"],
        ["Moderation", "moderationStatus"],
        ["Date", "createdAt"],
      ],
      reports: [
        ["Reporter", "reporter"],
        ["Target type", "targetType"],
        ["Category", "category"],
        ["Priority", "priority"],
        ["Status", "status"],
        ["Created", "createdAt"],
      ],
      audit: [
        ["Admin", "actor"],
        ["Action", "action"],
        ["Entity", "entityType"],
        ["Record ID", "entityId"],
        ["Date", "createdAt"],
      ],
    }[section] || [];

  const renderTable = () => (
    <>
      <div className="live-heading">
        <div>
          <span className="live-eyebrow">ADMIN WORKSPACE</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        {section === "skills" && (
          <button
            className="live-button primary"
            onClick={() => {
              setForm({ name: "", category: "Programming", description: "" });
              setModal({ type: "skill-create" });
            }}
          >
            <Plus size={16} /> Add skill
          </button>
        )}
      </div>
      {stats && (
        <div className="live-summary-strip">
          {Object.entries(stats.statistics || stats)
            .filter(([, v]) => typeof v === "number" || typeof v === "string")
            .slice(0, 6)
            .map(([key, value]) => (
              <div key={key}>
                <span>{key.replace(/([A-Z])/g, " $1")}</span>
                <b>{value}</b>
              </div>
            ))}
        </div>
      )}
      <section className="live-panel">
        <div className="live-toolbar">
          <label className="live-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={config.search}
            />
          </label>
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            {config.filters.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All records" : item.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          {["requests", "sessions", "reviews", "reports"].includes(section) && (
            <>
              <input
                className="live-date"
                type="date"
                aria-label="Start date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />
              <input
                className="live-date"
                type="date"
                aria-label="End date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
            </>
          )}
          {section === "reports" && (
            <>
              <select
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any priority</option>
                {["LOW", "MEDIUM", "HIGH"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <select
                value={targetType}
                onChange={(e) => {
                  setTargetType(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any target</option>
                {["USER", "REVIEW", "SESSION"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </>
          )}
          {section === "sessions" && (
            <label className="live-upcoming">
              <input
                type="checkbox"
                checked={upcoming}
                onChange={(e) => {
                  setUpcoming(e.target.checked);
                  setPage(1);
                }}
              />{" "}
              Upcoming
            </label>
          )}
          <button
            className="live-button secondary"
            onClick={() => setRefreshKey((v) => v + 1)}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
        {error ? (
          <div className="live-state error">
            <AlertCircle size={22} />
            <b>Could not load {config.title.toLowerCase()}</b>
            <span>{error}</span>
            <button
              className="live-button secondary"
              onClick={() => setRefreshKey((v) => v + 1)}
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="live-state">
            <span className="live-spinner" />
            Loading records…
          </div>
        ) : list.length === 0 ? (
          <div className="live-state">
            <Search size={24} />
            <b>No records found</b>
            <span>Try another search or filter.</span>
          </div>
        ) : (
          <div className="live-table-wrap">
            <table className="live-table">
              <thead>
                <tr>
                  {columns.map(([label]) => (
                    <th key={label}>{label}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((row) => (
                  <tr key={idOf(row)}>
                    {columns.map(([label, key]) => (
                      <td key={key}>{renderCell(row, key)}</td>
                    ))}
                    <td>
                      <div className="live-actions">
                        <button
                          className="live-icon-btn"
                          title="View details"
                          onClick={() => openDetails(row)}
                        >
                          <Eye size={16} />
                        </button>
                        {section === "skills" && (
                          <>
                            <button
                              className="live-icon-btn"
                              title="Edit skill"
                              onClick={() => {
                                setForm({
                                  name: row.name || "",
                                  category: row.category || "",
                                  description: row.description || "",
                                });
                                setModal({ type: "skill-edit", row });
                              }}
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              className="live-icon-btn"
                              title="Toggle skill availability"
                              onClick={() => perform("skill-toggle", row)}
                            >
                              <Activity size={16} />
                            </button>
                          </>
                        )}
                        {section === "reviews" &&
                          (row.moderationStatus === "HIDDEN" ? (
                            <button
                              className="live-button tiny"
                              onClick={() => perform("review-restore", row)}
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              className="live-button tiny danger"
                              onClick={() => openAction("review-hide", row)}
                            >
                              Hide
                            </button>
                          ))}
                        {section === "reports" && (
                          <>
                            <button
                              className="live-button tiny"
                              onClick={() => perform("report-assign", row)}
                            >
                              Assign to me
                            </button>
                            <button
                              className="live-icon-btn"
                              title="Update report"
                              onClick={() => openAction("report-update", row)}
                            >
                              <Flag size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!error && (
          <div className="live-pagination">
            <span>
              Page {pagination.currentPage || page} · {total} records
            </span>
            <div>
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((v) => v - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={
                  pagination.totalPages
                    ? page >= pagination.totalPages
                    : list.length < 10 || loading
                }
                onClick={() => setPage((v) => v + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
      {section === "users" && (
        <p className="live-info">
          <AlertCircle size={15} /> User management endpoints are declared in
          the backend router, but their controller exports are missing in the
          supplied backend archive.
        </p>
      )}
    </>
  );

  const details = modal?.row || {};
  return (
    <div className="live-admin-shell">
      <aside className={`live-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="live-brand">
          <span>
            <Sparkles size={20} />
          </span>
          <div>
            <b>Skill Exchanger</b>
            <small>ADMIN CONSOLE</small>
          </div>
          <button
            className="live-icon-btn mobile-only"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="live-nav-label">WORKSPACE</div>
        <nav>
          {nav.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `live-nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="live-sidebar-bottom">
          <div className="live-security">
            <ShieldCheck size={18} />
            <div>
              <b>Protected workspace</b>
              <small>Admin-only access</small>
            </div>
          </div>
          <NavLink to="/admin/profile" className="live-nav-link">
            <UserRound size={18} />
            Admin profile
          </NavLink>
          <button className="live-nav-link" onClick={logout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
      {mobileOpen && (
        <button
          className="live-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <main className="live-main">
        <header className="live-topbar">
          <button
            className="live-icon-btn mobile-only"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={19} />
          </button>
          <div className="live-breadcrumb">
            Admin <span>/</span>{" "}
            {config?.title ||
              (section === "profile" ? "Admin profile" : "Dashboard")}
          </div>
          <div className="live-top-user">
            <span className="live-avatar">
              {(user?.fullName || user?.username || "A")
                .slice(0, 1)
                .toUpperCase()}
            </span>
            <div>
              <b>{user?.fullName || user?.username || "Administrator"}</b>
              <small>Super Admin</small>
            </div>
          </div>
        </header>
        <div className="live-content">
          {section === "dashboard" ? (
            loading ? (
              <div className="live-state">
                <span className="live-spinner" />
                Loading dashboard…
              </div>
            ) : error ? (
              <div className="live-heading">
                <div>
                  <span className="live-eyebrow">PLATFORM OVERVIEW</span>
                  <h1>Dashboard</h1>
                  <p>{error}</p>
                </div>
              </div>
            ) : (
              renderDashboard()
            )
          ) : section === "profile" ? (
            <>
              <div className="live-heading">
                <div>
                  <span className="live-eyebrow">ACCOUNT</span>
                  <h1>Admin profile</h1>
                  <p>Administrator account information.</p>
                </div>
              </div>
              <section className="live-panel live-profile">
                <span className="live-profile-avatar">
                  {(user?.fullName || user?.username || "A")
                    .slice(0, 1)
                    .toUpperCase()}
                </span>
                <h2>{user?.fullName || user?.username || "Administrator"}</h2>
                <p>{user?.email || "—"}</p>
                <Status value="ADMIN" />
                <button className="live-button secondary" onClick={logout}>
                  <LogOut size={16} /> Sign out
                </button>
              </section>
            </>
          ) : config ? (
            renderTable()
          ) : (
            <div className="live-state">Page not found.</div>
          )}
        </div>
      </main>
      {modal && (
        <Modal
          title={
            modal.type === "details"
              ? "Record details"
              : modal.type === "skill-create" || modal.type === "skill-edit"
                ? modal.type === "skill-create"
                  ? "Create platform skill"
                  : "Edit platform skill"
                : modal.type === "review-hide"
                  ? "Hide review"
                  : "Update report"
          }
          onClose={() => setModal(null)}
          footer={
            <>
              <button
                className="live-button secondary"
                onClick={() => setModal(null)}
              >
                Close
              </button>
              {modal.type !== "details" && (
                <button
                  className="live-button primary"
                  disabled={busy}
                  onClick={async () => {
                    if (
                      modal.type === "skill-create" ||
                      modal.type === "skill-edit"
                    ) {
                      setBusy(true);
                      try {
                        if (modal.type === "skill-create")
                          await adminApi.createSkill(form);
                        else await adminApi.updateSkill(idOf(modal.row), form);
                        announce(
                          modal.type === "skill-create"
                            ? "Skill created."
                            : "Skill updated.",
                        );
                        setModal(null);
                        setRefreshKey((v) => v + 1);
                      } catch (err) {
                        announce(err.message);
                      } finally {
                        setBusy(false);
                      }
                    }
                    if (modal.type === "review-hide") {
                      if (!form.moderationReason.trim()) {
                        announce("Please provide a moderation reason.");
                        return;
                      }
                      perform("review-hide", modal.row);
                    }
                    if (modal.type === "report-update") {
                      if (
                        ["RESOLVED", "DISMISSED"].includes(form.status) &&
                        !form.adminNotes.trim()
                      ) {
                        announce(
                          "An explanation is required to resolve or dismiss a report.",
                        );
                        return;
                      }
                      setBusy(true);
                      try {
                        await adminApi.updateReportPriority(
                          idOf(modal.row),
                          form.priority,
                        );
                        await adminApi.updateReportStatus(
                          idOf(modal.row),
                          form.status,
                          form.adminNotes,
                        );
                        announce("Report updated successfully.");
                        setModal(null);
                        setRefreshKey((v) => v + 1);
                      } catch (err) {
                        announce(err.message || "Report update failed.");
                      } finally {
                        setBusy(false);
                      }
                    }
                  }}
                >
                  {busy ? "Saving…" : "Save changes"}
                </button>
              )}
            </>
          }
        >
          {modal.type === "details" ? (
            <div className="live-detail-grid">
              {Object.entries(details)
                .filter(
                  ([key, value]) =>
                    !key.startsWith("_") &&
                    (typeof value !== "object" || value === null),
                )
                .map(([key, value]) => (
                  <div key={key}>
                    <span>{key.replace(/([A-Z])/g, " $1")}</span>
                    <b>{String(value ?? "—")}</b>
                  </div>
                ))}
            </div>
          ) : modal.type === "skill-create" || modal.type === "skill-edit" ? (
            <div className="live-form">
              <Field label="Skill name">
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, name: e.target.value }))
                  }
                />
              </Field>
              <Field label="Category">
                <input
                  value={form.category}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, category: e.target.value }))
                  }
                />
              </Field>
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, description: e.target.value }))
                  }
                />
              </Field>
            </div>
          ) : modal.type === "review-hide" ? (
            <div className="live-form">
              <p>
                Provide a reason. Hidden reviews are excluded from public
                reviews and rating calculations.
              </p>
              <Field label="Moderation reason">
                <textarea
                  required
                  value={form.moderationReason}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, moderationReason: e.target.value }))
                  }
                />
              </Field>
            </div>
          ) : (
            <div className="live-form">
              <Field label="Priority">
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, priority: e.target.value }))
                  }
                >
                  {["LOW", "MEDIUM", "HIGH"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, status: e.target.value }))
                  }
                >
                  {["PENDING", "UNDER_REVIEW", "RESOLVED", "DISMISSED"].map(
                    (v) => (
                      <option key={v}>{v}</option>
                    ),
                  )}
                </select>
              </Field>
              <Field label="Admin notes / resolution explanation">
                <textarea
                  value={form.adminNotes}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, adminNotes: e.target.value }))
                  }
                />
              </Field>
              <p className="live-muted">
                An explanation is required when resolving or dismissing a
                report.
              </p>
            </div>
          )}
        </Modal>
      )}
      {notice && (
        <div className="live-toast">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}
    </div>
  );
}
