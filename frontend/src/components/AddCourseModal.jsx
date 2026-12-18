import { useState } from 'react';

import { X, BookOpen } from 'lucide-react';

import API from '../services/api';

function AddCourseModal({ onClose, onCourseAdded }) {

  const [courseName, setCourseName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Add new course
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      const trimmedName = courseName.trim();

      if (!trimmedName) {
        setError('Please enter a course name.');
        return;
      }

      await API.post('/courses', {
        course_name: trimmedName
      });

      onCourseAdded();

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Failed to add course. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">

      <div className="modal-container">

        {/* Modal Header */}

        <div className="modal-header">

          <div>

            <div className="modal-icon">
              <BookOpen size={22} />
            </div>

            <h2>Add New Course</h2>

            <p>Enter the course information below.</p>

          </div>

          <button
            className="modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

        </div>

        {/* Course Form */}

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label>Course Name</label>

            <input
              type="text"
              placeholder="Enter course name"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              maxLength={150}
              required
            />

          </div>

          {/* Error Message */}

          {error && (
            <p className="form-error">
              {error}
            </p>
          )}

          {/* Modal Actions */}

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
              <BookOpen size={17} />

              {loading ? 'Saving...' : 'Save Course'}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default AddCourseModal;