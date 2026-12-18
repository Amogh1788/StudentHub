import { useState, useEffect } from 'react';

import { X, UserPlus, ChevronDown } from 'lucide-react';

import API from '../services/api';

function AddStudentModal({ onClose, onStudentAdded }) {

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    course: '',
    age: ''
  });

  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);

  const [error, setError] = useState('');
  const [courseError, setCourseError] = useState('');
  const [loading, setLoading] = useState(false);


  // Fetch available courses from PostgreSQL
  const fetchCourses = async () => {
    try {
      setCoursesLoading(true);
      setCourseError('');

      const response = await API.get('/courses');

      // Remove duplicate course names returned by the JOIN query
      const uniqueCourses = [
        ...new Map(
          response.data.courses.map((course) => [
            course.id,
            {
              id: course.id,
              name: course.course_name
            }
          ])
        ).values()
      ];

      setCourses(uniqueCourses);

    } catch (error) {
      console.error('Error fetching courses:', error);

      setCourseError(
        error.response?.data?.message ||
        'Unable to load available courses.'
      );

    } finally {
      setCoursesLoading(false);
    }
  };


  // Load courses when modal opens
  useEffect(() => {
    fetchCourses();
  }, []);


  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };


  // Submit student details
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      if (courses.length === 0) {
        setError('Please add a course before registering a student.');
        return;
      }

      if (!formData.course) {
        setError('Please select a course.');
        return;
      }

      await API.post('/students', {
        ...formData,
        age: Number(formData.age)
      });

      onStudentAdded();

    } catch (error) {
      setError(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Failed to add student.'
      );

    } finally {
      setLoading(false);
    }
  };


  return (

    <div className="modal-overlay">

      <div className="modal-container">

        {/* MODAL HEADER */}

        <div className="modal-header">

          <div>

            <div className="modal-icon">
              <UserPlus size={22} />
            </div>

            <h2>Add New Student</h2>

            <p>
              Enter the student's information below.
            </p>

          </div>

          <button
            className="modal-close"
            onClick={onClose}
            type="button"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

        </div>


        {/* STUDENT FORM */}

        <form onSubmit={handleSubmit}>

          {/* STUDENT NAME */}

          <div className="form-group">

            <label>Student Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

          </div>


          {/* EMAIL */}

          <div className="form-group">

            <label>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              required
            />

          </div>


          {/* COURSE DROPDOWN */}

          <div className="form-group">

            <label>Course</label>

            <div style={{ position: 'relative' }}>

              <select
  className="course-select"
  name="course"
  value={formData.course}
  onChange={handleChange}
  required
  disabled={coursesLoading || courses.length === 0}
>

                <option value="" disabled>

                  {coursesLoading
                    ? 'Loading courses...'
                    : courses.length === 0
                      ? 'No courses available'
                      : 'Select a course'
                  }

                </option>

                {courses.map((course) => (

                  <option
                    key={course.id}
                    value={course.name}
                  >
                    {course.name}
                  </option>

                ))}

              </select>

              {!coursesLoading && courses.length > 0 && (
                <ChevronDown
                  size={18}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                    color: '#64748b'
                  }}
                />
              )}

            </div>

            {coursesLoading && (
              <small style={{ color: '#64748b' }}>
                Fetching available courses...
              </small>
            )}

            {courseError && (
              <p className="form-error">
                {courseError}
              </p>
            )}

            {!coursesLoading &&
              !courseError &&
              courses.length === 0 && (
                <p className="form-error">
                  No courses found. Please add a course first.
                </p>
              )}

          </div>


          {/* AGE */}

          <div className="form-group">

            <label>Age</label>

            <input
              type="number"
              name="age"
              placeholder="Enter age"
              min="1"
              max="100"
              value={formData.age}
              onChange={handleChange}
              required
            />

          </div>


          {/* ERROR MESSAGE */}

          {error && (
            <p className="form-error">
              {error}
            </p>
          )}


          {/* MODAL ACTIONS */}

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
              disabled={
                loading ||
                coursesLoading ||
                courses.length === 0
              }
            >

              <UserPlus size={17} />

              {loading ? 'Saving...' : 'Save Student'}

            </button>

          </div>

        </form>

      </div>

    </div>

  );

}

export default AddStudentModal;