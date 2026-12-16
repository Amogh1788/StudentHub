import { useState, useEffect } from 'react';
import { Search, BookOpen } from 'lucide-react';
import API from '../services/api';

function Courses({ onNavigate }) {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    try {
      const response = await API.get('/students');
      setStudents(response.data.students);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Group students by course
  const courses = Object.values(
    students.reduce((acc, student) => {
      if (!acc[student.course]) {
        acc[student.course] = {
          name: student.course,
          count: 0
        };
      }

      acc[student.course].count++;

      return acc;
    }, {})
  );

  const filteredCourses = courses.filter(course =>
    course.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="dashboard">

      <header className="topbar">
        <div>
        
          <h2>Courses</h2>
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
          <p className="welcome-label">COURSE MANAGEMENT</p>
          <h1>Available Courses</h1>
          <p>Explore courses currently registered by students.</p>
        </div>
      </section>

      <section className="students-section">

        <div className="section-header">
          <div>
            <h2>Course List</h2>
            <p>View courses and their enrolled students.</p>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>COURSE NAME</th>
                <th>STUDENTS ENROLLED</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="2">Loading courses...</td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan="2">No courses found.</td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
                  <tr key={course.name}>
                    <td>
                      <div className="student-info">
                        <div className="student-avatar">
                          <BookOpen size={18} />
                        </div>
                        <h4>{course.name}</h4>
                      </div>
                    </td>

                    <td>{course.count}</td>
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

export default Courses;