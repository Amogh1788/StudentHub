import { useState } from 'react';

import {
  X,
  BookOpen,
  Save,
  Trash2,
  AlertTriangle,
  Users,
  Pencil
} from 'lucide-react';

import API from '../services/api';

function CourseManagementModal({
  course,
  onClose,
  onCourseUpdated,
  onCourseDeleted
}) {

  const [courseName, setCourseName] = useState(course.name);
  const [error, setError] = useState('');

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);

  // Update Course
  const handleUpdate = async (e) => {
    e.preventDefault();

    const trimmedName = courseName.trim();

    if (!trimmedName) {
      setError('Course name is required.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await API.put(`/courses/${course.id}`, {
        course_name: trimmedName
      });

      onCourseUpdated();

    } catch (error) {

      setError(
        error.response?.data?.message ||
        'Failed to update course.'
      );

    } finally {
      setLoading(false);
    }
  };


  // Delete Course
  const handleDelete = async () => {

    try {
      setDeleting(true);
      setError('');

      await API.delete(`/courses/${course.id}`);

      onCourseDeleted();

    } catch (error) {

      setError(
        error.response?.data?.message ||
        'Failed to delete course.'
      );

    } finally {
      setDeleting(false);
    }
  };


  return (

    <div
      className="modal-overlay"
      onClick={onClose}
    >

      <div
        className="modal-container course-management-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-modal-title"
        onClick={(e) => e.stopPropagation()}
      >

        {/* HEADER */}

        <div className="modal-header">

          <div>

            <div className="modal-icon">
              <BookOpen size={22} />
            </div>

            <h2 id="course-modal-title">
              Manage Course
            </h2>

            <p>
              Edit or manage course information.
            </p>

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


        {/* COURSE INFORMATION */}

        <form onSubmit={handleUpdate}>

          <div className="form-group">

            <label>Course Name</label>

            <div className="course-edit-input">

              <Pencil size={17} />

              <input
                type="text"
                placeholder="Enter course name"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                maxLength={150}
                required
              />

            </div>

          </div>


          {/* ENROLLMENT INFORMATION */}

          <div className="course-enrollment-info">

            <Users size={20} />

            <div>

              <h4>Students Enrolled</h4>

              <p>
                {course.count} {course.count === 1 ? 'student ' : 'students '}
                currently enrolled in this course.
              </p>

            </div>

          </div>


          {/* DELETE SECTION */}

          <div className="course-delete-section">

            <div>

              <h3>Delete Course</h3>

              <p>
                {course.count > 0
                  ? 'Reassign all enrolled students before deleting this course.'
                  : 'Permanently remove this course from StudentHub.'
                }
              </p>

            </div>

            <button
              type="button"
              className="course-delete-btn"
              disabled={course.count > 0 || deleting || loading}
              onClick={() => setConfirmDelete(true)}
            >

              <Trash2 size={17} />

              Delete

            </button>

          </div>


          {/* DELETE CONFIRMATION */}

          {confirmDelete && (

            <div className="course-delete-confirm">

              <div className="course-delete-warning">
                <AlertTriangle size={24} />
              </div>

              <h3>Delete this course?</h3>

              <p>
                Are you sure you want to permanently delete
                <strong> {course.name}</strong>?
                This action cannot be undone.
              </p>

              <div className="course-delete-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="course-confirm-delete-btn"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 size={16} />

                  {deleting ? 'Deleting...' : 'Yes, Delete'}

                </button>

              </div>

            </div>

          )}


          {/* ERROR MESSAGE */}

          {error && (
            <p className="form-error">
              {error}
            </p>
          )}


          {/* MODAL ACTIONS */}

          {!confirmDelete && (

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
                disabled={loading || deleting}
              >

                <Save size={17} />

                {loading ? 'Saving...' : 'Save Changes'}

              </button>

            </div>

          )}

        </form>

      </div>

    </div>

  );

}

export default CourseManagementModal;