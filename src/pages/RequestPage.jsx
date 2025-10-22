import React, { useState } from "react";

const RequestPage = () => {
  const [formData, setFormData] = useState({
    employeeId: "",
    assetName: "",
    category: "",
    justification: "",
    quantity: 1,
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Handle input updates
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/assets/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSubmitted(true);
        setFormData({
          employeeId: "",
          assetName: "",
          category: "",
          justification: "",
          quantity: 1,
        });
      } else {
        alert("❌ Failed to submit request.");
      }
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Server error — check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  // After submission message
  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh]">
        <h2 className="text-2xl font-semibold text-green-600 mb-4">
          ✅ Request submitted successfully!
        </h2>
        <button
          onClick={() => setSubmitted(false)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto mt-12 bg-white shadow-lg rounded-2xl p-6">
      <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
        Request New Asset
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="employeeId"
          value={formData.employeeId}
          onChange={handleChange}
          placeholder="Employee ID"
          className="w-full p-2 border rounded-lg"
          required
        />

        <input
          name="assetName"
          value={formData.assetName}
          onChange={handleChange}
          placeholder="Asset Name"
          className="w-full p-2 border rounded-lg"
          required
        />

        <input
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="Category"
          className="w-full p-2 border rounded-lg"
        />

        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          className="w-full p-2 border rounded-lg"
          min="1"
          placeholder="Quantity"
        />

        <textarea
          name="justification"
          value={formData.justification}
          onChange={handleChange}
          placeholder="Justification / Reason"
          className="w-full p-2 border rounded-lg"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition"
        >
          {loading ? "Submitting..." : "Submit Request"}
        </button>
      </form>
    </div>
  );
};

export default RequestPage;
