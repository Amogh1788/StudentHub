import { useState } from 'react';
import { X, Save } from 'lucide-react';
import API from '../services/api';

function EditStudentModal({ student, onClose, onStudentUpdated }) {
  const [formData, setFormData] = useState({
    name: student.name,
    email: student.email,
    course: student.course,
    age: student.age
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      await API.put(`/students/${student.id}`, {
        ...formData,
        age: Number(formData.age)
      });

      onStudentUpdated();

    } catch (error) {
      setError(
        error.response?.data?.error || 'Failed to update student.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">

        <div className="modal-header">
          <div>
            <div className="modal-icon">
              <Save size={22} />
            </div>
            <h2>Edit Student</h2>
            <p>Update the student's information below.</p>
          </div>

          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Student Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Course</label>
            <input
              type="text"
              name="course"
              value={formData.course}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              min="1"
              max="100"
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-btn"
              disabled={loading}
            >
              <Save size={17} />
              {loading ? 'Updating...' : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default EditStudentModal;