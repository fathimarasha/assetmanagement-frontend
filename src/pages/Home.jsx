import React, { useState } from "react";

export default function Home({ user, assets = [], onLogout }) {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({
    employeeName: user.name || "",
    assetName: "",
    justification: "",
    quantity: 1,

  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const userAssets = assets.filter(
    (asset) => asset.assignedTo?.toLowerCase() === user.name?.toLowerCase()
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRequestData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/assets/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      if (res.ok) {
        setMessage(" Request submitted successfully!");
        setRequestData({ employeeName: user.name, assetName: "", reason: "" });
      } else {
        setMessage("Failed to submit request. Try again.");
      }
    } catch (err) {
      console.error("Error:", err);
      setMessage("⚠️ Server error — check connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        fontFamily: "Inter, Arial, sans-serif",
        backgroundColor: "#f5f9ff",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "40px 20px",
      }}
    >
      <h2
        style={{
          color: "#1e3a8a",
          fontSize: "28px",
          fontWeight: "700",
          marginBottom: "30px",
        }}
      >
        Welcome, {user.name || "User"}
      </h2>

      {/* Assigned Assets Table */}
      <div
        style={{
          backgroundColor: "white",
          border: "2px solid #1e3a8a",
          borderRadius: "12px",
          width: "80%",
          maxWidth: "900px",
          boxShadow: "0 4px 12px rgba(30, 58, 138, 0.2)",
          padding: "20px",
        }}
      >
        <h3
          style={{
            color: "#1e3a8a",
            textAlign: "center",
            marginBottom: "20px",
            fontWeight: "600",
          }}
        >
          Assets Assigned to You
        </h3>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "center",
            fontSize: "16px",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#e8edff" }}>
              <th style={{ border: "1px solid #1e3a8a", padding: "10px" }}>
                Name
              </th>
              <th style={{ border: "1px solid #1e3a8a", padding: "10px" }}>
                Asset Assigned
              </th>
              <th style={{ border: "1px solid #1e3a8a", padding: "10px" }}>
                Assigned Date
              </th>
            </tr>
          </thead>
          <tbody>
            {userAssets.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ padding: "15px", color: "#555" }}>
                  No assets assigned to you.
                </td>
              </tr>
            ) : (
              userAssets.map((asset, index) => (
                <tr key={index}>
                  <td style={{ border: "1px solid #1e3a8a", padding: "10px" }}>
                    {user.name}
                  </td>
                  <td style={{ border: "1px solid #1e3a8a", padding: "10px" }}>
                    {asset.assetName || "Unnamed Asset"}
                  </td>
                  <td style={{ border: "1px solid #1e3a8a", padding: "10px" }}>
                    {asset.dateAssigned
                      ? new Date(asset.dateAssigned).toLocaleDateString()
                      : "N/A"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Request New Asset Button */}
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button
            onClick={() => setShowRequestModal(true)}
            style={{
              backgroundColor: "#1e3a8a",
              color: "white",
              padding: "10px 25px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              transition: "0.3s",
            }}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#162d6c")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "#1e3a8a")}
          >
            + Request New Asset
          </button>
        </div>
      </div>

      {/* Logout Button */}
      <button
        onClick={onLogout}
        style={{
          marginTop: "30px",
          backgroundColor: "#1e3a8a",
          color: "white",
          padding: "10px 20px",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "600",
        }}
      >
        Logout
      </button>

      {/* Request Modal */}
      {showRequestModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowRequestModal(false);
          }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "white",
              padding: "40px",
              borderRadius: "16px",
              width: "550px",
              boxShadow: "0 6px 30px rgba(0,0,0,0.25)",
            }}
          >
            <h2
              style={{
                color: "#1e3a8a",
                fontWeight: "700",
                textAlign: "center",
                marginBottom: "25px",
              }}
            >
              Request a New Asset
            </h2>
            <form onSubmit={handleSubmitRequest}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    color: "#1e3a8a",
                    fontWeight: "500",
                    marginBottom: "6px",
                  }}
                >
                  Asset Name
                </label>
                <input
                  type="text"
                  name="assetName"
                  value={requestData.assetName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Wireless Mouse"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1.5px solid #1e3a8a",
                    borderRadius: "8px",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    color: "#1e3a8a",
                    fontWeight: "500",
                    marginBottom: "6px",
                  }}
                >
                  Reason for Request
                </label>
                <textarea
                  name="reason"
                  value={requestData.reason}
                  onChange={handleChange}
                  required
                  placeholder="Why do you need this asset?"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1.5px solid #1e3a8a",
                    borderRadius: "8px",
                    outline: "none",
                    height: "100px",
                    resize: "none",
                  }}
                />
              </div>

              {message && (
                <div
                  style={{
                    fontSize: "14px",
                    color: message.includes("✅") ? "green" : "red",
                    marginBottom: "10px",
                    textAlign: "center",
                  }}
                >
                  {message}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "10px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  style={{
                    backgroundColor: "#ccc",
                    color: "#333",
                    padding: "10px 18px",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    backgroundColor: "#1e3a8a",
                    color: "white",
                    padding: "10px 20px",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  {loading ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
