import {
  Users,
  GraduationCap,
  UserPlus
} from 'lucide-react';

import StatCard from './StatCard';
import { useState, useEffect } from 'react';
import API from '../services/api';

function Dashboard({ onNavigate }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await API.get('/students');
      setStudents(response.data.students);

    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Display only the 3 newest students
  const recentStudents = [...students]
    .sort((a, b) => b.id - a.id)
    .slice(0, 3);
    const recentAdmissions = students.filter((student) => {
  const admissionDate = new Date(student.created_at);
  const sevenDaysAgo = new Date();

  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  return admissionDate >= sevenDaysAgo;
}).length;

const averageAge = students.length > 0
  ? (
      students.reduce((total, student) => total + Number(student.age), 0) /
      students.length
    ).toFixed(1)
  : 0;

  return (
    <main className="dashboard">

      <header className="topbar">
        <div>
        
          <h2>Dashboard</h2>
        </div>

        <div className="topbar-right">
          <button
  className="profile-avatar"
  onClick={() => onNavigate('Settings')}
  title="Go to Settings"
  aria-label="Go to Settings"
>
  A
</button>
        </div>
      </header>

      <section className="welcome-section">
        <div>
          <p className="welcome-label">OVERVIEW</p>
          <h1>Welcome back, Administrator 👋</h1>
          <p>Here's what's happening with your students today.</p>
        </div>
      </section>

<section className="stats-grid">
  <StatCard
    title="Total Students"
    value={students.length}
    subtitle="Registered students"
    icon={Users}
  />

  <StatCard
    title="Total Courses"
    value={new Set(students.map(student => student.course)).size}
    subtitle="Unique courses"
    icon={GraduationCap}
  />

  <StatCard
    title="Recent Admissions"
    value={recentAdmissions}
    subtitle="Registered in last 7 days"
    icon={UserPlus}
  />

  <StatCard
    title="Average Age"
    value={averageAge}
    subtitle="Average student age"
    icon={Users}
  />
</section>

      <section className="students-section">

        <div className="section-header">
          <div>
            <h2>Recent Students</h2>
            <p>Recently registered students.</p>
          </div>

          <button
            className="view-all-btn"
            onClick={() => onNavigate('Students')}
          >
            View All Students
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>COURSE</th>
                <th>AGE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4">Loading students...</td>
                </tr>
              ) : recentStudents.length === 0 ? (
                <tr>
                  <td colSpan="4">No students found.</td>
                </tr>
              ) : (
                recentStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="student-info">
                        <div className="student-avatar">
                          {student.name.charAt(0)}
                        </div>

                        <div>
                          <h4>{student.name}</h4>
                          <span>{student.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{student.course}</td>
                    <td>{student.age}</td>

                    <td>
                      <span className="status-badge">Active</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </section>

    </main>
  );
}

export default Dashboard;