import { useEffect, useState } from "react";
import { createStudent, fetchStudents } from "./api.js";
import "./App.css";

const emptyForm = {
  name: "",
  age: "",
  grade: "",
  email: ""
};

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(true);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await fetchStudents();
      setStudents(data);
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", message: "" });

    try {
      const payload = {
        name: form.name.trim(),
        age: form.age,
        grade: form.grade.trim(),
        email: form.email.trim()
      };

      await createStudent(payload);
      setForm(emptyForm);
      await loadStudents();
      setStatus({ type: "success", message: "Student saved" });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Student Collector</p>
          <h1>Collect student data fast.</h1>
          <p className="subtitle">Save student records straight into your local MongoDB.</p>
        </div>
      </header>

      <main className="grid">
        <section className="card">
          <h2>New Student</h2>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                required
              />
            </label>
            <label>
              Age
              <input
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="18"
                type="number"
                min="1"
                required
              />
            </label>
            <label>
              Grade
              <input
                name="grade"
                value={form.grade}
                onChange={handleChange}
                placeholder="12"
                required
              />
            </label>
            <label>
              Email (optional)
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="jane@example.com"
                type="email"
              />
            </label>
            <button type="submit">Save student</button>
            {status.message && (
              <p className={status.type === "error" ? "status error" : "status success"}>
                {status.message}
              </p>
            )}
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <h2>Saved Students</h2>
            <button className="ghost" onClick={loadStudents} type="button">
              Refresh
            </button>
          </div>
          {loading ? (
            <p className="muted">Loading...</p>
          ) : students.length === 0 ? (
            <p className="muted">No students saved yet.</p>
          ) : (
            <ul className="list">
              {students.map((student) => (
                <li key={student.id}>
                  <div>
                    <h3>{student.name}</h3>
                    <p>
                      Age {student.age} · Grade {student.grade}
                    </p>
                    {student.email && <p className="muted">{student.email}</p>}
                  </div>
                  <span className="timestamp">{new Date(student.created_at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
