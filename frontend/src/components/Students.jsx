import {
  Search,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';

import { useState, useEffect } from 'react';
import API from '../services/api';

import AddStudentModal from './AddStudentModal';
import EditStudentModal from './EditStudentModal';
import DeleteConfirmModal from './DeleteConfirmModal';

function Students({ onNavigate }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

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

  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase();

    return (
      student.name.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search) ||
      student.course.toLowerCase().includes(search)
    );
  });

  return (
    <main className="dashboard">

      <header className="topbar">
        <div>
        
          <h2>Students</h2>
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
          <p className="welcome-label">STUDENT MANAGEMENT</p>
          <h1>All Students</h1>
          <p>Manage, monitor and organize your student records.</p>
        </div>

        <button
          className="add-student-btn"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={18} />
          Add Student
        </button>
      </section>

      <section className="students-section">

        <div className="section-header">
          <div>
            <h2>Student Records</h2>
            <p>View and manage all registered students.</p>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, email or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>COURSE</th>
                <th>AGE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading students...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5">No students found.</td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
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

                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn"
                          onClick={() => setEditingStudent(student)}
                          title="Edit Student"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          className="action-btn delete-action-btn"
                          onClick={() => setDeletingStudent(student)}
                          title="Delete Student"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </section>

      {showAddModal && (
        <AddStudentModal
          onClose={() => setShowAddModal(false)}
          onStudentAdded={() => {
            setShowAddModal(false);
            fetchStudents();
          }}
        />
      )}

      {editingStudent && (
        <EditStudentModal
          student={editingStudent}
          onClose={() => setEditingStudent(null)}
          onStudentUpdated={() => {
            setEditingStudent(null);
            fetchStudents();
          }}
        />
      )}

      {deletingStudent && (
        <DeleteConfirmModal
          student={deletingStudent}
          onClose={() => setDeletingStudent(null)}
          onStudentDeleted={() => {
            setDeletingStudent(null);
            fetchStudents();
          }}
        />
      )}

    </main>
  );
}

export default Students;