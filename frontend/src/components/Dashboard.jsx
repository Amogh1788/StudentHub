import { useState, useEffect } from 'react';

import {
  Users,
  GraduationCap,
  UserPlus,
  CalendarDays,
  Award
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from 'recharts';

import StatCard from './StatCard';
import API from '../services/api';

const CHART_COLORS = [
  '#2563eb',
  '#16a34a',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#0891b2'
];

function Dashboard({ onNavigate }) {

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);


  // FETCH DASHBOARD DATA
  const fetchDashboardData = async () => {

    try {
      setLoading(true);

      const [studentsResponse, coursesResponse] = await Promise.all([
        API.get('/students'),
        API.get('/courses')
      ]);

      setStudents(studentsResponse.data.students);
      setCourses(coursesResponse.data.courses);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);

    } finally {
      setLoading(false);
    }

  };


  useEffect(() => {
    fetchDashboardData();
  }, []);


  // GROUP COURSES
  const groupedCourses = Object.values(
    courses.reduce((acc, course) => {

      if (!acc[course.id]) {
        acc[course.id] = {
          id: course.id,
          name: course.course_name,
          count: course.students_enrolled
        };
      }

      return acc;

    }, {})
  );


  // TOTAL COURSES
  const totalCourses = groupedCourses.length;


  // RECENT ADMISSIONS - LAST 7 DAYS
  const recentAdmissions = students.filter((student) => {

    if (!student.created_at) return false;

    const admissionDate = new Date(student.created_at);
    const sevenDaysAgo = new Date();

    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    return admissionDate >= sevenDaysAgo &&
           admissionDate <= new Date();

  }).length;


  // AVERAGE AGE
  const validAges = students
    .map(student => Number(student.age))
    .filter(age => Number.isFinite(age) && age > 0);

  const averageAge = validAges.length > 0
    ? (
        validAges.reduce((total, age) => total + age, 0) /
        validAges.length
      ).toFixed(1)
    : 0;


  // MOST POPULAR COURSE
  const mostPopularCourse = [...groupedCourses]
    .sort((a, b) => b.count - a.count)[0];

  const popularCourseName =
    mostPopularCourse && mostPopularCourse.count > 0
      ? mostPopularCourse.name
      : 'No enrollments';


  // CHART 1: STUDENT ENROLLMENT BY COURSE
  const enrollmentData = [...groupedCourses]
    .sort((a, b) => b.count - a.count)
    .map(course => ({
      course: course.name,
      students: course.count
    }));


  // CHART 2: COURSE DISTRIBUTION
  const distributionData = enrollmentData.filter(
    course => course.students > 0
  );


  // CHART 3: STUDENT AGE DISTRIBUTION
  const ageGroups = [
    { range: 'Below 18', min: 0, max: 17 },
    { range: '18–20', min: 18, max: 20 },
    { range: '21–23', min: 21, max: 23 },
    { range: '24+', min: 24, max: Infinity }
  ];

  const ageDistribution = ageGroups.map(group => ({
    ageGroup: group.range,

    students: validAges.filter(
      age => age >= group.min && age <= group.max
    ).length
  }));


  // CHART 4: REGISTRATION TRENDS - LAST 7 DAYS
  const getDateKey = (date) => {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;

  };

  const registrationCounts = students.reduce((acc, student) => {

    if (!student.created_at) return acc;

    const date = new Date(student.created_at);

    if (Number.isNaN(date.getTime())) return acc;

    const key = getDateKey(date);

    acc[key] = (acc[key] || 0) + 1;

    return acc;

  }, {});

  const registrationTrend = Array.from(
    { length: 7 },
    (_, index) => {

      const date = new Date();

      date.setDate(date.getDate() - (6 - index));

      const key = getDateKey(date);

      return {
        date: date.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short'
        }),

        registrations: registrationCounts[key] || 0
      };

    }
  );


  // RECENT STUDENTS
  const recentStudents = [...students]
    .sort((a, b) => b.id - a.id)
    .slice(0, 3);


  return (

    <main className="dashboard">

      {/* TOPBAR */}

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


      {/* WELCOME SECTION */}

      <section className="welcome-section">

        <div>

          <p className="welcome-label">
            ANALYTICS OVERVIEW
          </p>

          <h1>
            Welcome back, Administrator 👋
          </h1>

          <p>
            Monitor student enrollment and institutional statistics.
          </p>

        </div>

      </section>


      {/* KPI CARDS */}

      <section className="stats-grid">

        <StatCard
          title="Total Students"
          value={loading ? '...' : students.length}
          subtitle="Registered students"
          icon={Users}
        />

        <StatCard
          title="Total Courses"
          value={loading ? '...' : totalCourses}
          subtitle="Available courses"
          icon={GraduationCap}
        />

        <StatCard
          title="Recent Admissions"
          value={loading ? '...' : recentAdmissions}
          subtitle="Registered in last 7 days"
          icon={UserPlus}
        />

        <StatCard
          title="Average Age"
          value={loading ? '...' : averageAge}
          subtitle="Average student age"
          icon={CalendarDays}
        />

        <StatCard
          title="Most Popular Course"
          value={loading ? '...' : popularCourseName}
          subtitle="Highest enrollment"
          icon={Award}
        />

      </section>


      {/* ANALYTICS CHARTS */}

      <section className="analytics-section">

        <div className="analytics-heading">

          <div>
            <h2>Student Analytics</h2>

            <p>
              Visual insights into enrollment and student demographics.
            </p>
          </div>

        </div>


        <div className="analytics-grid">


          {/* CHART 1: ENROLLMENT BY COURSE */}

          <div className="analytics-card enrollment-chart-card">

            <div className="analytics-card-header">

              <div>
                <h3>Student Enrollment by Course</h3>

                <p>Number of students in each course.</p>
              </div>

            </div>

            {loading ? (

              <div className="chart-empty">
                Loading analytics...
              </div>

            ) : enrollmentData.length === 0 ? (

              <div className="chart-empty">
                No course data available.
              </div>

            ) : (

              <ResponsiveContainer width="100%" height={300}>

                <BarChart
                  data={enrollmentData}
                  layout="vertical"
                  margin={{
                    top: 10,
                    right: 25,
                    left: 15,
                    bottom: 10
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="course"
                    width={145}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="students"
                    name="Students"
                    fill="#2563eb"
                    radius={[0, 6, 6, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            )}

          </div>


          {/* CHART 2: COURSE DISTRIBUTION */}

          <div className="analytics-card">

            <div className="analytics-card-header">

              <div>
                <h3>Course Distribution</h3>

                <p>Student distribution across courses.</p>
              </div>

            </div>

            {loading ? (

              <div className="chart-empty">
                Loading analytics...
              </div>

            ) : distributionData.length === 0 ? (

              <div className="chart-empty">
                No enrollment data available.
              </div>

            ) : (

              <ResponsiveContainer width="100%" height={300}>

                <PieChart>

                  <Pie
                    data={distributionData}
                    dataKey="students"
                    nameKey="course"
                    cx="50%"
                    cy="45%"
                    innerRadius={58}
                    outerRadius={90}
                    paddingAngle={3}
                  >

                    {distributionData.map((entry, index) => (

                      <Cell
                        key={entry.course}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />

                    ))}

                  </Pie>

                  <Tooltip />

                  <Legend
  verticalAlign="bottom"
  align="center"
  height={48}
  iconSize={9}
  wrapperStyle={{
    fontSize: '11px',
    lineHeight: '17px'
  }}
/>

                </PieChart>

              </ResponsiveContainer>

            )}

          </div>


          {/* CHART 3: AGE DISTRIBUTION */}

          <div className="analytics-card">

            <div className="analytics-card-header">

              <div>
                <h3>Student Age Distribution</h3>

                <p>Students grouped by age range.</p>
              </div>

            </div>

            {loading ? (

              <div className="chart-empty">
                Loading analytics...
              </div>

            ) : (

              <ResponsiveContainer width="100%" height={280}>

                <BarChart
                  data={ageDistribution}
                  margin={{
                    top: 20,
                    right: 15,
                    left: 0,
                    bottom: 5
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="ageGroup"
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    allowDecimals={false}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="students"
                    name="Students"
                    fill="#16a34a"
                    radius={[6, 6, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            )}

          </div>


          {/* CHART 4: REGISTRATION TRENDS */}

          <div className="analytics-card">

            <div className="analytics-card-header">

              <div>
                <h3>Student Registration Trends</h3>

                <p>Daily registrations over the last 7 days.</p>
              </div>

            </div>

            {loading ? (

              <div className="chart-empty">
                Loading analytics...
              </div>

            ) : (

              <ResponsiveContainer width="100%" height={280}>

                <LineChart
                  data={registrationTrend}
                  margin={{
                    top: 20,
                    right: 20,
                    left: 0,
                    bottom: 5
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    allowDecimals={false}
                  />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="registrations"
                    name="Registrations"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: '#8b5cf6'
                    }}
                    activeDot={{ r: 7 }}
                  />

                </LineChart>

              </ResponsiveContainer>

            )}

          </div>


        </div>

      </section>


      {/* RECENT STUDENTS */}

      <section className="students-section">

        <div className="section-header">

          <div>

            <h2>Recent Students</h2>

            <p>
              Recently registered students.
            </p>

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
                  <td colSpan="4">
                    Loading students...
                  </td>
                </tr>

              ) : recentStudents.length === 0 ? (

                <tr>
                  <td colSpan="4">
                    No students found.
                  </td>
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
                      <span className="status-badge">
                        Active
                      </span>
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