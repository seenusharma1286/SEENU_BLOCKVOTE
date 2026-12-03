import { useState } from "react";

export default function AdminElectionForm({ onCreated }) {
  const [form, setForm] = useState({
    election_name: "", description: "",
    start_date: "", end_date: "",
    scope_type: "COLLEGE", scope_value: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("admin_token");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = {
        election_name: form.election_name,
        description: form.description,
        start_date: new Date(form.start_date).toISOString(),
        end_date: new Date(form.end_date).toISOString(),
        scope_type: form.scope_type,
        scope_value: form.scope_type === "COLLEGE" ? null : form.scope_value,
        status: "draft",
      };
      const res = await fetch("http://localhost:8000/admin/elections", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to create election");
      alert("Election created! Status auto-managed based on time.");
      onCreated && onCreated(data.election);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 bg-white p-4 rounded shadow">
      <h3 className="font-bold text-lg">Create Election</h3>
      {error && <p className="text-red-600">{error}</p>}
      <input name="election_name" placeholder="Election Name" value={form.election_name} onChange={handleChange} required className="w-full border p-2 rounded" />
      <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className="w-full border p-2 rounded" />

      <label className="block text-sm font-semibold">Start Date & Time</label>
      <input type="datetime-local" name="start_date" value={form.start_date} onChange={handleChange} required className="w-full border p-2 rounded" />
      <label className="block text-sm font-semibold">End Date & Time</label>
      <input type="datetime-local" name="end_date" value={form.end_date} onChange={handleChange} required className="w-full border p-2 rounded" />
      <p className="text-xs text-gray-500">Election time window ke andar automatically start/close hoga.</p>

      <hr />
      <p className="text-sm font-semibold">Eligibility Scope</p>
      <select name="scope_type" value={form.scope_type} onChange={handleChange} className="w-full border p-2 rounded">
        <option value="COLLEGE">Whole College</option>
        <option value="DEPARTMENT">Specific Department</option>
        <option value="YEAR">Specific Year</option>
        <option value="CLASS">Specific Class</option>
      </select>
      {form.scope_type !== "COLLEGE" && (
        <input name="scope_value" placeholder={
          form.scope_type === "DEPARTMENT" ? "e.g. Computer" :
          form.scope_type === "YEAR" ? "e.g. 3rd Year" : "e.g. CS-3A"
        } value={form.scope_value} onChange={handleChange} required className="w-full border p-2 rounded" />
      )}

      <button type="submit" disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50">
        {loading ? "Creating..." : "Create Election"}
      </button>
    </form>
  );
}