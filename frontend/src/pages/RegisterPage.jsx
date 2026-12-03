import { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "", email: "", voter_number: "", password: "",
    college_id: "", department: "", year: "", class_name: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Registration failed");
      alert("Registration successful! Wait for admin verification.");
      window.location.href = "/login";
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 bg-white shadow rounded-xl">
      <h2 className="text-2xl font-bold mb-4">Student Registration</h2>
      {error && <p className="text-red-600 mb-3">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="voter_number" placeholder="Voter Number" value={form.voter_number} onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="password" type="password" placeholder="Password (min 8)" value={form.password} onChange={handleChange} required minLength={8} className="w-full border p-2 rounded" />

        <hr />
        <p className="text-sm font-semibold text-gray-600">College Info (for election eligibility)</p>
        <input name="college_id" placeholder="College ID (e.g. CSE2023001)" value={form.college_id} onChange={handleChange} required className="w-full border p-2 rounded" />
        <select name="department" value={form.department} onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">Select Department</option>
          <option>Computer</option><option>Mechanical</option><option>Civil</option>
          <option>Electrical</option><option>Electronics</option><option>IT</option>
        </select>
        <select name="year" value={form.year} onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">Select Year</option>
          <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
        </select>
        <input name="class_name" placeholder="Class (e.g. CS-3A)" value={form.class_name} onChange={handleChange} required className="w-full border p-2 rounded" />

        <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}