import React, { useEffect, useMemo, useState } from "react";
import ReactECharts from "echarts-for-react";
import { Edit, Trash, Bell } from "lucide-react";


/**
 * Fully offline version with dummy data only — no fetch/HTTP.
 * - Cards: Total, Active Assignments, Available
 * - Donut chart: Assets by Status
 * - Modal: Add Asset (updates chart & cards instantly)
 * - Notifications: Asset request system with Accept/Deny
 */

export default function App({ user = { name: "Demo User" }, onLogout = () => alert("Logged out!") }) {
  // ------------------ Dummy Data ------------------
  const initialNotifications = [
    {
      _id: "n1",
      userName: "Rajesh Kumar",
      assetName: "Dell Latitude 7420",
      reason: "Need for new project assignment",
      timestamp: new Date().toISOString(),
      status: "pending"
    },
    {
      _id: "n2",
      userName: "Sneha Patel",
      assetName: "MacBook Pro 14",
      reason: "Current laptop is slow, need upgrade for development work",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      status: "pending"
    },
    {
      _id: "n3",
      userName: "Amit Singh",
      assetName: "iPad Air (5th Gen)",
      reason: "Required for client presentations",
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      status: "pending"
    }
  ];

  const initialAssets = [
    {
      _id: "a1",
      assetName: "Dell Latitude 7420",
      status: "Available",
      category: "Laptop",
      assignedTo: "",
      location: "Bangalore HQ",
      serialNumber: "DL-7420-001",
      purchaseDate: "2024-01-15",
      notes: "Spare unit, 16GB RAM"
    },
    {
      _id: "a2",
      assetName: "MacBook Pro 14",
      status: "Assigned",
      category: "Laptop",
      assignedTo: "Aisha Khan",
      location: "Remote - Mumbai",
      serialNumber: "MBP14-2023-117",
      purchaseDate: "2023-11-02",
      notes: "Design team"
    },
    {
      _id: "a3",
      assetName: "HP LaserJet Pro M404",
      status: "In Repair",
      category: "Printer",
      assignedTo: "",
      location: "Bangalore HQ",
      serialNumber: "HP-M404-09",
      purchaseDate: "2022-08-19",
      notes: "Paper feed issue"
    },
    {
      _id: "a4",
      assetName: "iPhone 13",
      status: "Assigned",
      category: "Phone",
      assignedTo: "Rahul Mehta",
      location: "Delhi Office",
      serialNumber: "IPH13-DEL-44",
      purchaseDate: "2024-05-07",
      notes: "Sales lead, 128GB"
    },
    {
      _id: "a5",
      assetName: "Lenovo ThinkPad T14",
      status: "Available",
      category: "Laptop",
      assignedTo: "",
      location: "Chennai Office",
      serialNumber: "LTP-T14-221",
      purchaseDate: "2023-09-28",
      notes: ""
    },
    {
      _id: "a6",
      assetName: "Cisco Catalyst 9200",
      status: "Retired",
      category: "Network",
      assignedTo: "",
      location: "Old DC Rack",
      serialNumber: "C9200-OLD-12",
      purchaseDate: "2020-02-10",
      notes: "Decommissioned after refresh"
    },
    {
      _id: "a7",
      assetName: "Samsung 27\" Monitor",
      status: "Assigned",
      category: "Monitor",
      assignedTo: "Priya Sharma",
      location: "Bangalore HQ",
      serialNumber: "S27F-PR-32",
      purchaseDate: "2024-03-12",
      notes: "Color-calibrated"
    },
    {
      _id: "a8",
      assetName: "Jabra Evolve2 65",
      status: "Available",
      category: "Headset",
      assignedTo: "",
      location: "Bangalore HQ",
      serialNumber: "JB-EV2-65-08",
      purchaseDate: "2024-06-01",
      notes: "New stock"
    },
    {
      _id: "a9",
      assetName: "iPad Air (5th Gen)",
      status: "Assigned",
      category: "Tablet",
      assignedTo: "Neha Gupta",
      location: "Hyderabad Office",
      serialNumber: "IPDAIR5-HYD-03",
      purchaseDate: "2023-12-14",
      notes: "Field demo device"
    },
    {
      _id: "a10",
      assetName: "APC Smart-UPS 1500",
      status: "In Repair",
      category: "UPS",
      assignedTo: "",
      location: "Server Room",
      serialNumber: "APC-1500-07",
      purchaseDate: "2021-07-22",
      notes: "Battery replacement pending"
    }
  ];

  // ------------------ State ------------------
  const [assets, setAssets] = useState(initialAssets);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [formData, setFormData] = useState({
    assetName: "",
    status: "Available",
    category: "",
    assignedTo: "",
    location: "",
    serialNumber: "",
    purchaseDate: "",
    notes: ""
  });

  // Simulate loading effect (for a nicer first paint)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  // Derived metrics from assets
  const totalAssets = assets.length;
  const availableAssets = useMemo(
    () => assets.filter((a) => a.status === "Available").length,
    [assets]
  );
  const assignedCount = useMemo(
    () => assets.filter((a) => a.status === "Assigned").length,
    [assets]
  );
  const activeAssignments = assignedCount;

  // Status aggregation & chart data (derived each render)
  const statusCounts = useMemo(() => {
    return assets.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, {});
  }, [assets]);

  const pieData = useMemo(
    () => Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
    [statusCounts]
  );

  // Pending notifications count
  const pendingNotifications = useMemo(
    () => notifications.filter(n => n.status === "pending"),
    [notifications]
  );

  // ------------------ Handlers ------------------
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddAsset = () => {
    const newAsset = {
      _id: "mock-" + (Date.now() + Math.random()).toString(36),
      ...formData
    };
    setAssets((prev) => [...prev, newAsset]);
    setShowAddModal(false);
    setFormData({
      assetName: "",
      status: "Available",
      category: "",
      assignedTo: "",
      location: "",
      serialNumber: "",
      purchaseDate: "",
      notes: ""
    });
  };

  const handleAcceptRequest = (notificationId) => {
    const notification = notifications.find(n => n._id === notificationId);
    if (notification) {
      // Update the asset to be assigned to the user
      setAssets(prev => prev.map(asset => 
        asset.assetName === notification.assetName 
          ? { ...asset, status: "Assigned", assignedTo: notification.userName }
          : asset
      ));
      // Remove the notification
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
    }
  };

  const handleDenyRequest = (notificationId) => {
    // Simply remove the notification
    setNotifications(prev => prev.filter(n => n._id !== notificationId));
  };

  const handleEditAsset = (id) => {
    alert(`Edit asset ${id} - functionality to be implemented`);
  };

  const handleDeleteAsset = (id) => {
    if (window.confirm("Are you sure you want to delete this asset?")) {
      setAssets(prev => prev.filter(a => a._id !== id));
    }
  };

  // ------------------ Styles ------------------
  const cardStyle = {
    background: "#fff",
    borderRadius: 12,
    padding: 20,
    boxShadow: "0 6px 14px rgba(20,20,30,0.06)",
    minWidth: 220
  };

  const buttonStyle = {
    background: "#fff",
    color: "#2563eb",
    border: "1px solid #2563eb",
    padding: "8px 16px",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
    transition: "0.2s"
  };

  const primaryButtonStyle = {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14
  };

  const pillStyle = {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600
  };

  const statusPillColor = (status) => {
    switch (status) {
      case "Available":
        return { background: "#e8f5e9", color: "#2e7d32" };
      case "Assigned":
        return { background: "#fff3e0", color: "#ef6c00" };
      case "In Repair":
        return { background: "#ffebee", color: "#c62828" };
      case "Retired":
        return { background: "#eceff1", color: "#455a64" };
      default:
        return { background: "#e0e7ff", color: "#1e40af" };
    }
  };

  // Chart option
  const get3DPieOption = () => ({
    title: {
      text: "Assets by Status",
      left: "center",
      top: 10,
      textStyle: { fontSize: 18, fontWeight: "bold", color: "#1e293b" }
    },
    tooltip: { trigger: "item", formatter: "{b}: {d}%" },
    legend: { bottom: 0, data: pieData.map((d) => d.name) },
    series: [
      {
        name: "Assets",
        type: "pie",
        radius: ["40%", "70%"],
        label: {
          show: true,
          formatter: "{b}: {d}%",
          fontSize: 14,
          fontWeight: "bold"
        },
        itemStyle: {
          borderRadius: 8,
          borderColor: "#fff",
          borderWidth: 2,
          shadowBlur: 25,
          shadowColor: "rgba(0,0,0,0.3)"
        },
        labelLine: { smooth: true, length: 20, length2: 10 },
        data: pieData.map((d, i) => ({
          ...d,
          itemStyle: {
            color: ["#00BCD4", "#FF9800", "#4CAF50", "#E91E63", "#9E9E9E"][i % 5],
            shadowBlur: 15,
            shadowColor: "rgba(0,0,0,0.4)"
          }
        }))
      }
    ]
  });

  // ------------------ Return JSX ------------------
  return (
    <div
      style={{
        background: "#f6f8fb",
        minHeight: "100vh",
        fontFamily: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif"
      }}
    >
      {/* Header */}
      <header
        style={{
          background: "#fff",
          padding: "16px 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #e5e7eb",
          position: "sticky",
          top: 0,
          zIndex: 10
        }}
      >
        <h2 style={{ color: "#2563eb", margin: 0 }}>Asset Manager</h2>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div style={{ fontSize: 14, color: "#64748b" }}>Hi, {user?.name}</div>
          
          {/* Notification Button */}
          <button 
            onClick={() => setShowNotificationModal(true)} 
            style={{
              ...buttonStyle,
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}
          >
            <Bell size={18} />
            {pendingNotifications.length > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  background: "#dc2626",
                  color: "#fff",
                  borderRadius: "50%",
                  width: 20,
                  height: 20,
                  fontSize: 11,
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                {pendingNotifications.length}
              </span>
            )}
          </button>
          
          <button onClick={() => setShowAddModal(true)} style={primaryButtonStyle}>
            + Add Asset
          </button>
          <button onClick={onLogout} style={buttonStyle}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Dashboard */}
      <div style={{ padding: 28, maxWidth: 1200, margin: "0 auto" }}>
        {/* Summary Cards */}
        <div
          style={{
            display: "grid",
            gap: 20,
            marginBottom: 20,
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))"
          }}
        >
          <div style={cardStyle}>
            <div style={{ color: "#64748b", fontSize: 14, marginBottom: 6 }}>Total Assets</div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>
              {loading ? "…" : totalAssets}
            </div>
          </div>
          <div style={cardStyle}>
            <div style={{ color: "#64748b", fontSize: 14, marginBottom: 6 }}>Active Assignments</div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>
              {loading ? "…" : activeAssignments}
            </div>
          </div>
          <div style={cardStyle}>
            <div style={{ color: "#64748b", fontSize: 14, marginBottom: 6 }}>Available Assets</div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>
              {loading ? "…" : availableAssets}
            </div>
          </div>
        </div>

        {/* Donut Chart */}
        <div style={cardStyle}>
          <ReactECharts option={get3DPieOption()} style={{ height: 400 }} />
        </div>

        {/* Simple List (optional preview of data) */}
        <div style={{ ...cardStyle, marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <h4 style={{ margin: 0 }}>Recent Assets</h4>
            <small style={{ color: "#64748b" }}>{assets.length} items</small>
          </div>
          <div style={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", color: "#475569" }}>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Name</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Status</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Category</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Assigned To</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Location</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Serial</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Purchase Date</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid #e5e7eb" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "10px 8px" }}>{a.assetName || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>
                      <span style={{ ...pillStyle, ...statusPillColor(a.status) }}>{a.status}</span>
                    </td>
                    <td style={{ padding: "10px 8px" }}>{a.category || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>{a.assignedTo || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>{a.location || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>{a.serialNumber || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>{a.purchaseDate || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>
                      <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                        <button
                          onClick={() => handleEditAsset(a._id)}
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "#2563eb"
                          }}
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteAsset(a._id)}
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "#dc2626"
                          }}
                          title="Delete"
                        >
                          <Trash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {assets.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ padding: 16, textAlign: "center", color: "#64748b" }}>
                      No assets yet. Click "Add Asset".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Asset Modal */}
      {showAddModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 30,
              width: "520px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)"
            }}
          >
            <h3 style={{ marginBottom: 16, color: "#2563eb" }}>Add New Asset</h3>

            <div style={{ display: "grid", gap: 12 }}>
              <input
                name="assetName"
                placeholder="Asset Name"
                value={formData.assetName}
                onChange={handleInputChange}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              />
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              >
                <option>Available</option>
                <option>Assigned</option>
                <option>In Repair</option>
                <option>Retired</option>
              </select>
              <input
                name="category"
                placeholder="Category"
                value={formData.category}
                onChange={handleInputChange}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              />
              <input
                name="assignedTo"
                placeholder="Assigned To"
                value={formData.assignedTo}
                onChange={handleInputChange}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              />
              <input
                name="location"
                placeholder="Location"
                value={formData.location}
                onChange={handleInputChange}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              />
              <input
                name="serialNumber"
                placeholder="Serial Number"
                value={formData.serialNumber}
                onChange={handleInputChange}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              />
              <input
                type="date"
                name="purchaseDate"
                value={formData.purchaseDate}
                onChange={handleInputChange}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              />
              <textarea
                name="notes"
                placeholder="Notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
              />
            </div>

            <div
              style={{
                marginTop: 20,
                display: "flex",
                justifyContent: "flex-end",
                gap: 10
              }}
            >
              <button
                onClick={() => setShowAddModal(false)}
                style={{ ...buttonStyle, padding: "8px 16px" }}
              >
                Cancel
              </button>
              <button onClick={handleAddAsset} style={primaryButtonStyle}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification Modal */}
      {showNotificationModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowNotificationModal(false);
          }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 30,
              width: "600px",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, color: "#2563eb" }}>Asset Requests</h3>
              <button
                onClick={() => setShowNotificationModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 24,
                  cursor: "pointer",
                  color: "#64748b"
                }}
              >
                ×
              </button>
            </div>

            {pendingNotifications.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "#64748b" }}>
                <Bell size={48} style={{ opacity: 0.3, marginBottom: 12 }} />
                <p>No pending requests</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {pendingNotifications.map((notification) => (
                  <div
                    key={notification._id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 8,
                      padding: 16,
                      background: "#f9fafb"
                    }}
                  >
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
                        <div>
                          <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>
                            {notification.userName}
                          </div>
                          <div style={{ fontSize: 12, color: "#64748b" }}>
                            {new Date(notification.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ marginTop: 12 }}>
                        <div style={{ fontSize: 13, color: "#475569", marginBottom: 4 }}>
                          <strong>Asset:</strong> {notification.assetName}
                        </div>
                        <div style={{ fontSize: 13, color: "#475569" }}>
                          <strong>Reason:</strong> {notification.reason}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                      <button
                        onClick={() => handleDenyRequest(notification._id)}
                        style={{
                          background: "#fff",
                          color: "#dc2626",
                          border: "1px solid #dc2626",
                          padding: "6px 16px",
                          borderRadius: 6,
                          cursor: "pointer",
                          fontWeight: 600,
                          fontSize: 13
                        }}
                      >
                        Deny
                      </button>
                      <button
                        onClick={() => handleAcceptRequest(notification._id)}
                        style={{
                          background: "#16a34a",
                          color: "#fff",
                          border: "none",
                          padding: "6px 16px",
                          borderRadius: 6,
                          cursor: "pointer",
                          fontWeight: 600,
                          fontSize: 13
                        }}
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}