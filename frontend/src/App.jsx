import { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  Activity,
  ClipboardList,
  FileText,
  Settings,
  Bell,
  Sprout,
  Leaf,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  TrendingDown,
  IndianRupee,
  ShieldAlert,
  BrainCircuit,
  Search,
  MessageSquareText,
  Clock3,
  Send,
  ChevronRight,
  Check,
  Play,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import "./App.css";

const API_BASE = "https://eko-sathi-ai-backend-2026.onrender.com";

const ACTION_TYPES = [
  "Personalized Follow-up",
  "Send Reengagement Message",
  "Offer Discount",
  "Maintain Relationship",
];

const COLORS = {
  Regular: "#159447",
  Declining: "#f2a51a",
  Inactive: "#54aeea",
};

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const getLastPurchase = (days) => {
  const value = Number(days);

  if (!Number.isFinite(value)) return "N/A";
  return value === 0 ? "Today" : `${value} days ago`;
};

const getPriority = (risk) => {
  if (risk >= 80) return "Critical";
  if (risk >= 60) return "High";
  if (risk >= 40) return "Medium";
  return "Low";
};

function CustomersPage({ customers }) {
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("All");

  const filteredCustomers = customers.filter((customer) => {
    const name = String(
      customer.name || customer.customer_name || ""
    ).toLowerCase();

    const id = String(customer.id || customer.customer_id || "");

    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      id.includes(search.toLowerCase());

    const matchesSegment =
      segmentFilter === "All" || customer.segment === segmentFilter;

    return matchesSearch && matchesSegment;
  });

  return (
    <>
      <section className="stats-grid">
        {["Regular", "Declining", "Inactive"].map((segment) => (
          <article className="stat-card" key={segment}>
            <div className="stat-label">{segment} Customers</div>
            <div className="stat-value">
              {customers.filter((c) => c.segment === segment).length}
            </div>
            <div className="stat-foot">Live database records</div>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Users size={18} color="#159447" /> Customer Directory
            </h2>
            <p className="panel-subtitle">
              Search and filter customer behaviour
            </p>
          </div>

          <span className="workflow-status">
            {filteredCustomers.length} customers
          </span>
        </div>

        <div className="data-toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name or ID..."
            />
          </div>

          <select
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value)}
          >
            <option value="All">All Segments</option>
            <option value="Regular">Regular</option>
            <option value="Declining">Declining</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table className="customer-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Segment</th>
                <th>Risk Score</th>
                <th>Priority</th>
                <th>Last Purchase</th>
                <th>Frequency</th>
                <th>Monthly Spend</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer, index) => {
                const risk = Number(
                  customer.risk_score ?? customer.risk ?? 0
                );

                return (
                  <tr
                    key={
                      customer.id ||
                      customer.customer_id ||
                      index
                    }
                  >
                    <td>
                      #{customer.id || customer.customer_id || "—"}
                    </td>
                    <td>
                      <strong>
                        {customer.name ||
                          customer.customer_name ||
                          "Unknown"}
                      </strong>
                    </td>
                    <td>{customer.segment || "—"}</td>
                    <td>{risk.toFixed(1)}</td>
                    <td>{getPriority(risk)}</td>
                    <td>
                      {getLastPurchase(customer.last_purchase_days)}
                    </td>
                    <td>{customer.purchase_frequency ?? "—"}</td>
                    <td>{formatCurrency(customer.monthly_spend)}</td>
                  </tr>
                );
              })}

              {!filteredCustomers.length && (
                <tr>
                  <td colSpan="8" className="empty-cell">
                    No matching customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function RiskAnalysisPage({ customers }) {
  const sorted = [...customers].sort(
    (a, b) =>
      Number(b.risk_score ?? b.risk ?? 0) -
      Number(a.risk_score ?? a.risk ?? 0)
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <ShieldAlert size={18} color="#159447" /> Customer Risk Analysis
          </h2>
          <p className="panel-subtitle">
            Customers ranked by churn risk score
          </p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="customer-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Segment</th>
              <th>Risk Score</th>
              <th>Priority</th>
              <th>Last Purchase</th>
              <th>Suggested Action</th>
            </tr>
          </thead>

          <tbody>
            {sorted.map((customer, index) => {
              const risk = Number(
                customer.risk_score ?? customer.risk ?? 0
              );

              return (
                <tr
                  key={
                    customer.id ||
                    customer.customer_id ||
                    index
                  }
                >
                  <td>
                    {customer.name ||
                      customer.customer_name ||
                      `Customer ${customer.id}`}
                  </td>
                  <td>{customer.segment || "—"}</td>
                  <td>{risk.toFixed(1)}</td>
                  <td>{getPriority(risk)}</td>
                  <td>
                    {getLastPurchase(customer.last_purchase_days)}
                  </td>
                  <td>
                    {risk >= 60
                      ? "Immediate Re-engagement"
                      : risk >= 40
                      ? "Engagement Campaign"
                      : "Maintain Relationship"}
                  </td>
                </tr>
              );
            })}

            {!sorted.length && (
              <tr>
                <td colSpan="6" className="empty-cell">
                  No risk data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ActionsPage({
  actions,
  customers,
  loading,
  onApprove,
  onExecute,
  onCreate,
  actionBusy,
}) {
  const [search, setSearch] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [actionType, setActionType] = useState(ACTION_TYPES[0]);
  const [message, setMessage] = useState("");

  const filteredActions = actions.filter((action) =>
    JSON.stringify(action).toLowerCase().includes(search.toLowerCase())
  );

  const statusLabel = (status) =>
    String(status || "unknown").replaceAll("_", " ");

  const handleCreate = (event) => {
    event.preventDefault();

    if (!customerId) return;

    onCreate({
      customer_id: Number(customerId),
      action: actionType,
      message: message.trim(),
    });
  };

  return (
    <>
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Send size={18} color="#159447" /> Create Retention Action
            </h2>
            <p className="panel-subtitle">
              Create an action for a customer. It will need approval before
              execution.
            </p>
          </div>
        </div>

        <form className="action-create-form" onSubmit={handleCreate}>
          <div className="form-field">
            <label htmlFor="action-customer">Select Customer</label>
            <select
              id="action-customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Choose a customer</option>

              {customers.map((customer, index) => {
                const id = customer.id ?? customer.customer_id;
                const name =
                  customer.name ||
                  customer.customer_name ||
                  `Customer ${id}`;

                return (
                  <option key={id || index} value={id}>
                    {name} — ID {id}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="action-type">Action Type</label>
            <select
              id="action-type"
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              required
            >
              {ACTION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="action-message">
              Message <span>(optional)</span>
            </label>
            <textarea
              id="action-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a personalized message for the customer..."
              rows="3"
            />
          </div>

          <div className="form-submit-row">
            <button
              className="review-button"
              type="submit"
              disabled={!customerId || actionBusy === "create"}
            >
              <Check size={14} />
              {actionBusy === "create" ? "Creating..." : "Create Action"}
            </button>
          </div>
        </form>

        {!customers.length && (
          <p className="panel-subtitle">
            No customers are available. Check that customer data has loaded.
          </p>
        )}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <ClipboardList size={18} color="#159447" /> Retention Actions
            </h2>
            <p className="panel-subtitle">
              Review actions. Approve before execution.
            </p>
          </div>

          <span className="workflow-status">
            {actions.length} actions
          </span>
        </div>

        <div className="data-toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actions or customers..."
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="customer-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Message / Action</th>
                <th>Status</th>
                <th>Created</th>
                <th>Controls</th>
              </tr>
            </thead>

            <tbody>
              {filteredActions.map((action, index) => {
                const id = action.id || action.action_id;
                const status = String(action.status || "").toLowerCase();
                const pending =
                  status === "pending" ||
                  status === "pending_approval";
                const approved = status === "approved";
                const busy = actionBusy === String(id);

                return (
                  <tr key={id || index}>
                    <td>
                      {action.customer_name ||
                        (action.customer_id
                          ? `Customer ${action.customer_id}`
                          : "—")}
                    </td>

                    <td>
                      <span className="truncate-cell">
                        {action.message ||
                          action.recommended_action ||
                          action.action ||
                          "—"}
                      </span>
                    </td>

                    <td>
                      <span className="workflow-status">
                        {statusLabel(action.status)}
                      </span>
                    </td>

                    <td>{formatDate(action.created_at)}</td>

                    <td>
                      <div className="action-controls">
                        {pending && (
                          <button
                            className="review-button"
                            disabled={busy}
                            onClick={() => onApprove(id)}
                            title="Approve this action"
                          >
                            <Check size={14} />
                            {busy ? "Working..." : "Approve"}
                          </button>
                        )}

                        {(approved || status === "ready_to_execute") && (
                          <button
                            className="review-button"
                            disabled={busy}
                            onClick={() => onExecute(id)}
                            title="Execute approved action"
                          >
                            <Play size={14} />
                            {busy ? "Working..." : "Execute"}
                          </button>
                        )}

                        {!pending &&
                          !approved &&
                          status !== "ready_to_execute" && (
                            <span className="panel-subtitle">
                              No action available
                            </span>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!filteredActions.length && (
                <tr>
                  <td colSpan="5" className="empty-cell">
                    {loading ? "Loading actions..." : "No actions found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function DataTablePage({ title, subtitle, rows, columns, loading }) {
  const [search, setSearch] = useState("");

  const filtered = rows.filter((row) =>
    JSON.stringify(row).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">{title}</h2>
          <p className="panel-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="data-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
          />
        </div>

        <span>{filtered.length} records</span>
      </div>

      <div className="table-wrapper">
        <table className="customer-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col}>{col.replaceAll("_", " ")}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filtered.map((row, index) => (
              <tr key={row.id || row.action_id || index}>
                {columns.map((col) => (
                  <td key={col}>
                    {col === "created_at"
                      ? formatDate(row[col])
                      : String(row[col] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}

            {!filtered.length && (
              <tr>
                <td
                  colSpan={columns.length || 1}
                  className="empty-cell"
                >
                  {loading ? "Loading..." : "No records found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [summary, setSummary] = useState({});
  const [customers, setCustomers] = useState([]);
  const [highRiskCustomers, setHighRiskCustomers] = useState([]);
  const [actions, setActions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [actionBusy, setActionBusy] = useState("");

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Customers", icon: Users },
    { name: "Risk Analysis", icon: Activity },
    { name: "Actions", icon: ClipboardList },
    { name: "Execution Logs", icon: FileText },
    { name: "Settings", icon: Settings },
  ];

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const endpoints = [
        "/api/summary",
        "/api/customers",
        "/api/high-risk",
        "/api/worker/actions",
        "/api/worker/execution-logs",
      ];

      const responses = await Promise.all(
        endpoints.map((endpoint) =>
          fetch(`${API_BASE}${endpoint}`)
        )
      );

      const failed = responses.find((response) => !response.ok);

      if (failed) {
        throw new Error(`Backend API error: HTTP ${failed.status}`);
      }

      const [
        summaryData,
        customerData,
        riskData,
        actionData,
        logData,
      ] = await Promise.all(
        responses.map((response) => response.json())
      );

      setSummary(summaryData || {});
      setCustomers(customerData.customers || []);
      setHighRiskCustomers(riskData.customers || []);
      setActions(actionData.actions || []);
      setLogs(logData.logs || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Dashboard API error:", err);

      setError(
        err.message ||
          "Unable to connect to the backend. Check whether Flask is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const performAction = async (id, operation) => {
    if (!id) {
      setError("Action ID is missing. Refresh the dashboard and try again.");
      return;
    }

    setActionBusy(String(id));
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/worker/actions/${encodeURIComponent(id)}/${operation}`,
        { method: "POST" }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            `Action failed: HTTP ${response.status}`
        );
      }

      await fetchData();
    } catch (err) {
      setError(err.message || `Could not ${operation} this action.`);
    } finally {
      setActionBusy("");
    }
  };

  const createAction = async (actionData) => {
    setActionBusy("create");
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/worker/action`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(actionData),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            `Could not create action: HTTP ${response.status}`
        );
      }

      await fetchData();
      setError("");
    } catch (err) {
      setError(err.message || "Could not create this action.");
    } finally {
      setActionBusy("");
    }
  };

  const totalCustomers =
    Number(summary.total_customers) || customers.length;

  const inactiveCustomers =
    Number(summary.inactive_customers) ||
    customers.filter((c) => c.segment === "Inactive").length;

  const decliningCustomers = customers.filter(
    (c) => c.segment === "Declining"
  ).length;

  const currentRevenue = customers.reduce(
    (total, customer) =>
      total + Number(customer.monthly_spend || 0),
    0
  );

  const previousRevenue = customers.reduce(
    (total, customer) =>
      total + Number(customer.previous_month_spend || 0),
    0
  );

  const revenueGrowth = previousRevenue
    ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
    : 0;

  const pendingActions = actions.filter((action) =>
    ["pending", "pending_approval"].includes(
      String(action.status || "").toLowerCase()
    )
  ).length;

  const segmentData = ["Regular", "Declining", "Inactive"].map(
    (name) => ({
      name,
      value: customers.filter(
        (customer) => customer.segment === name
      ).length,
      color: COLORS[name],
    })
  );

  const revenueData = [
    { name: "Previous Month", revenue: previousRevenue },
    { name: "Current Month", revenue: currentRevenue },
  ];

  const stats = [
    {
      label: "Total Customers",
      value: totalCustomers.toLocaleString("en-IN"),
      note: "Customers in database",
      icon: Users,
      color: "green",
    },
    {
      label: "Inactive Customers",
      value: inactiveCustomers,
      note: "Require re-engagement",
      icon: AlertTriangle,
      color: "orange",
    },
    {
      label: "Declining Customers",
      value: decliningCustomers,
      note: "Showing reduced activity",
      icon: TrendingDown,
      color: "red",
    },
    {
      label: "Current Revenue",
      value: formatCurrency(currentRevenue),
      note: `${revenueGrowth.toFixed(1)}% vs previous month`,
      icon: IndianRupee,
      color: "blue",
    },
  ];

  const handleRefresh = () => fetchData();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <Leaf size={25} />
          </div>

          <div>
            <h2>Eko Sathi AI</h2>
            <p>Customer Retention</p>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <h3>AI-Powered Customer Care</h3>
            <p>Smarter Retention.</p>
            <p>Greener Tomorrow.</p>

            <div className="promo-icon">
              <Sprout size={34} />
            </div>
          </div>

          <div className="profile">
            <div className="profile-avatar">AD</div>
            <div className="profile-info">
              <h4>Admin User</h4>
              <p>Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Pages&nbsp; / &nbsp;<strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <div className="system-status">
              <span className="status-dot" />
              {error ? "Connection Error" : "System Online"}
            </div>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={17} />
            </button>

            <div className="topbar-avatar">AD</div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">
                AI CUSTOMER RETENTION PLATFORM
              </div>

              <h1>
                {activePage === "Dashboard"
                  ? "Welcome back, Admin!"
                  : activePage}
              </h1>

              <p>
                {activePage === "Customers"
                  ? "Explore customer profiles, purchase behaviour and churn risk."
                  : "Monitor customer behaviour, detect churn risks and manage AI-powered retention actions."}
              </p>

              {lastUpdated && (
                <p>
                  Last updated:{" "}
                  {lastUpdated.toLocaleTimeString("en-IN")}
                </p>
              )}
            </div>

            <button
              className="refresh-button"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw
                size={14}
                className={loading ? "refreshing" : ""}
              />
              {loading ? "Loading..." : "Refresh Dashboard"}
            </button>
          </section>

          {error && (
            <div className="panel" role="alert">
              <p style={{ color: "#e34c5b" }}>
                <AlertTriangle size={16} /> {error}
              </p>
              <p className="panel-subtitle">
                Check that the deployed backend is available.
              </p>
            </div>
          )}

          {activePage === "Customers" ? (
            <CustomersPage customers={customers} />
          ) : activePage === "Risk Analysis" ? (
            <RiskAnalysisPage
              customers={
                highRiskCustomers.length
                  ? highRiskCustomers
                  : customers
              }
            />
          ) : activePage === "Actions" ? (
            <ActionsPage
              actions={actions}
              customers={customers}
              loading={loading}
              onApprove={(id) => performAction(id, "approve")}
              onExecute={(id) => performAction(id, "execute")}
              onCreate={createAction}
              actionBusy={actionBusy}
            />
          ) : activePage === "Execution Logs" ? (
            <DataTablePage
              title="Execution Logs"
              subtitle="Recorded worker and action execution events"
              rows={logs}
              columns={["id", "event", "created_at", "details"]}
              loading={loading}
            />
          ) : activePage === "Settings" ? (
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">
                    <Settings size={18} /> System Settings
                  </h2>
                  <p className="panel-subtitle">
                    Frontend and backend connection details
                  </p>
                </div>
              </div>

              <div className="settings-row">
                <span>Backend API</span>
                <strong>{API_BASE}</strong>
              </div>

              <div className="settings-row">
                <span>Database data</span>
                <strong>Loaded through Flask APIs</strong>
              </div>

              <div className="settings-row">
                <span>Action execution</span>
                <strong>Requires human approval</strong>
              </div>
            </section>
          ) : (
            <>
              {loading && customers.length === 0 ? (
                <section className="panel">
                  <div className="empty-state">
                    <RefreshCw size={30} />
                    <p>Loading live dashboard data...</p>
                  </div>
                </section>
              ) : (
                <>
                  <section className="stats-grid">
                    {stats.map((stat) => {
                      const Icon = stat.icon;

                      return (
                        <article className="stat-card" key={stat.label}>
                          <div className="stat-top">
                            <div className="stat-label">
                              {stat.label}
                            </div>

                            <div className={`stat-icon ${stat.color}`}>
                              <Icon size={19} />
                            </div>
                          </div>

                          <div className="stat-value">{stat.value}</div>
                          <div className="stat-foot">{stat.note}</div>
                        </article>
                      );
                    })}
                  </section>

                  <section className="dashboard-grid">
                    <article className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="panel-title">
                            <TrendingUp size={17} color="#159447" /> Revenue
                            Comparison
                          </h2>
                          <p className="panel-subtitle">
                            Current month vs previous month
                          </p>
                        </div>
                      </div>

                      <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={revenueData}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                            />
                            <XAxis dataKey="name" />
                            <YAxis
                              tickFormatter={(value) =>
                                `₹${value / 1000}k`
                              }
                            />
                            <Tooltip
                              formatter={(value) =>
                                formatCurrency(value)
                              }
                            />
                            <Bar
                              dataKey="revenue"
                              fill="#159447"
                              radius={[5, 5, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <p className="panel-subtitle">
                        Previous: {formatCurrency(previousRevenue)} | Current:{" "}
                        {formatCurrency(currentRevenue)}
                      </p>
                    </article>

                    <article className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="panel-title">
                            <Users size={17} color="#159447" /> Customer
                            Segments
                          </h2>
                          <p className="panel-subtitle">
                            Customer distribution by behaviour
                          </p>
                        </div>
                      </div>

                      <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={segmentData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={85}
                            >
                              {segmentData.map((entry) => (
                                <Cell
                                  key={entry.name}
                                  fill={entry.color}
                                />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </article>
                  </section>

                  <section className="panel workflow-panel">
                    <div className="panel-header">
                      <div>
                        <h2 className="panel-title">
                          <BrainCircuit size={18} color="#159447" /> AI
                          Retention Workflow
                        </h2>
                        <p className="panel-subtitle">
                          Human approval before action execution
                        </p>
                      </div>

                      <span className="workflow-status">
                        {pendingActions} pending approvals
                      </span>
                    </div>

                    <div className="workflow-steps">
                      {[
                        [
                          "Customer Data Analysis",
                          "Customer purchase behaviour analyzed",
                          customers.length ? "Completed" : "Waiting",
                          Search,
                        ],
                        [
                          "AI Risk Identification",
                          "Churn risk scores generated",
                          customers.length ? "Completed" : "Waiting",
                          BrainCircuit,
                        ],
                        [
                          "Personalized Action Generation",
                          "Customer-specific messages prepared",
                          actions.length ? "Ready" : "Waiting",
                          MessageSquareText,
                        ],
                        [
                          "Manager Approval",
                          "Human approval required before execution",
                          pendingActions
                            ? `${pendingActions} Pending`
                            : "No Pending Actions",
                          ShieldAlert,
                        ],
                        [
                          "Action Execution",
                          "Approved actions tracked and logged",
                          logs.length ? "Tracked" : "Waiting",
                          Send,
                        ],
                      ].map(([title, description, status, Icon], index) => (
                        <div className="workflow-step" key={title}>
                          <div className="workflow-step-icon">
                            <Icon size={19} />
                          </div>

                          <h4>
                            {index + 1}. {title}
                          </h4>

                          <p>{description}</p>
                          <span className="workflow-status">{status}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bottom-grid">
                    <article className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="panel-title">
                            <AlertTriangle size={18} color="#e34c5b" /> High-Risk
                            Customers
                          </h2>
                          <p className="panel-subtitle">
                            Customers requiring immediate attention
                          </p>
                        </div>

                        <button
                          className="panel-action"
                          onClick={() => setActivePage("Risk Analysis")}
                        >
                          View All <ChevronRight size={13} />
                        </button>
                      </div>

                      <div className="table-wrapper">
                        <table className="customer-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Segment</th>
                              <th>Risk Score</th>
                              <th>Last Purchase</th>
                            </tr>
                          </thead>

                          <tbody>
                            {highRiskCustomers.slice(0, 5).map(
                              (customer, index) => (
                                <tr
                                  key={
                                    customer.id ||
                                    customer.customer_id ||
                                    index
                                  }
                                >
                                  <td>
                                    {customer.id || customer.customer_id}
                                  </td>
                                  <td>
                                    {customer.name ||
                                      customer.customer_name}
                                  </td>
                                  <td>{customer.segment}</td>
                                  <td>
                                    {Number(
                                      customer.risk_score ??
                                        customer.risk ??
                                        0
                                    ).toFixed(1)}
                                  </td>
                                  <td>
                                    {getLastPurchase(
                                      customer.last_purchase_days
                                    )}
                                  </td>
                                </tr>
                              )
                            )}

                            {!highRiskCustomers.length && (
                              <tr>
                                <td colSpan="5">
                                  No high-risk customers found.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </article>

                    <article className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="panel-title">
                            <Activity size={18} color="#159447" /> Recent
                            Activity
                          </h2>
                          <p className="panel-subtitle">
                            Latest recorded system events
                          </p>
                        </div>

                        <button
                          className="panel-action"
                          onClick={() => setActivePage("Execution Logs")}
                        >
                          View All <ChevronRight size={13} />
                        </button>
                      </div>

                      <div className="activity-list">
                        {logs.slice(0, 5).map((log, index) => (
                          <div
                            className="activity-item"
                            key={log.id || index}
                          >
                            <div className="activity-icon">
                              <Clock3 size={16} />
                            </div>

                            <div className="activity-details">
                              <h4>
                                {String(
                                  log.event || "System activity"
                                ).replaceAll("_", " ")}
                              </h4>

                              <p>
                                {typeof log.details === "string"
                                  ? log.details
                                  : JSON.stringify(log.details || {})}
                              </p>

                              <p>{formatDate(log.created_at)}</p>
                            </div>
                          </div>
                        ))}

                        {!logs.length && (
                          <div className="empty-state">
                            <Clock3 size={25} />
                            <p>No activity recorded yet.</p>
                          </div>
                        )}
                      </div>
                    </article>
                  </section>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;