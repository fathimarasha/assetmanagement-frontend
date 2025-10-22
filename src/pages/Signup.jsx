import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: "user" }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErr(data.message || "Signup failed");
        return;
      }

      alert("Signup successful! Please login.");
      navigate("/"); // Redirect to login page
    } catch (error) {
      setErr("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "linear-gradient(to right, #1e3a8a, #3b82f6)", // Blue gradient background
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          padding: "60px",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "450px", // Big modal
          boxShadow: "0 8px 40px rgba(0,0,0,0.3)",
        }}
      >
        <h1 style={{ textAlign: "center", color: "#1e40af", marginBottom: "25px" }}>
          Create Your Account
        </h1>

        <form style={{ display: "flex", flexDirection: "column", gap: "20px" }} onSubmit={handleSignup}>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{
              padding: "14px",
              borderRadius: "12px",
              border: "2px solid #3b82f6",
              fontSize: "15px",
            }}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              padding: "14px",
              borderRadius: "12px",
              border: "2px solid #3b82f6",
              fontSize: "15px",
            }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              padding: "14px",
              borderRadius: "12px",
              border: "2px solid #3b82f6",
              fontSize: "15px",
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "15px",
              borderRadius: "12px",
              border: "none",
              backgroundColor: "#1e3a8a",
              color: "#fff",
              fontSize: "17px",
              fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#3b82f6")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "#1e3a8a")}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {err && <p style={{ color: "red", marginTop: "15px", textAlign: "center" }}>{err}</p>}

        <p style={{ marginTop: "25px", textAlign: "center", color: "#1e3a8a", fontWeight: "bold" }}>
          Already have an account?{" "}
          <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => navigate("/login")}>
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
}
