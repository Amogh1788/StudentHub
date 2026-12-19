import { useState, useEffect } from 'react';

import {
  Search,
  BookOpen,
  GraduationCap,
  SlidersHorizontal,
  ChevronDown,
  RotateCcw,
  Download,
  FileText,
  FileSpreadsheet,
  Plus,
  Pencil
} from 'lucide-react';

import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import API from '../services/api';

import AddCourseModal from './AddCourseModal';
import CourseManagementModal from './CourseManagementModal';


function Courses({ onNavigate }) {

  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [selectedCourseForManagement, setSelectedCourseForManagement] = useState(null);

  // Filter states
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [minEnrolled, setMinEnrolled] = useState('');

  // Fetch courses from PostgreSQL
  const fetchCourses = async () => {
    try {
      setLoading(true);

      const response = await API.get('/courses');

      setCourses(response.data.courses);

    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);


  // GROUP STUDENTS BY COURSE

  const groupedCourses = Object.values(
    courses.reduce((acc, row) => {

      if (!acc[row.id]) {
        acc[row.id] = {
          id: row.id,
          name: row.course_name,
          count: row.students_enrolled,
          students: []
        };
      }

      if (row.student_id !== null) {
        acc[row.id].students.push({
          id: row.student_id,
          name: row.student_name,
          email: row.student_email,
          age: row.student_age
        });
      }

      return acc;

    }, {})
  );


  // SEARCH AND FILTERING

  const filteredCourses = groupedCourses
    .map((course) => {

      const search = searchTerm.trim().toLowerCase();

      // Search by course name
      const matchesCourseSearch = course.name
        .toLowerCase()
        .includes(search);

      // Filter students by age
      const ageFilteredStudents = course.students.filter((student) => {

        const age = Number(student.age);

        const validAge =
          student.age !== null &&
          student.age !== undefined &&
          student.age !== '' &&
          Number.isFinite(age);

        const matchesMinAge =
          minAge === '' ||
          (validAge && age >= Number(minAge));

        const matchesMaxAge =
          maxAge === '' ||
          (validAge && age <= Number(maxAge));

        return matchesMinAge && matchesMaxAge;

      });

      // Search by student name or email
      const visibleStudents =
        !search || matchesCourseSearch
          ? ageFilteredStudents
          : ageFilteredStudents.filter((student) =>
              student.name?.toLowerCase().includes(search) ||
              student.email?.toLowerCase().includes(search)
            );

      const matchesSearch =
        !search ||
        matchesCourseSearch ||
        visibleStudents.length > 0;

      // Filter by selected course
      const matchesSelectedCourse =
        selectedCourse === 'All Courses' ||
        course.name === selectedCourse;

      // Filter by minimum enrollment
      const matchesEnrollment =
        minEnrolled === '' ||
        course.count >= Number(minEnrolled);

      // Filter by age
      const hasAgeFilter =
        minAge !== '' || maxAge !== '';

      const matchesAge =
        !hasAgeFilter ||
        ageFilteredStudents.length > 0;

      return {
        ...course,
        students: visibleStudents,

        shouldDisplay:
          matchesSearch &&
          matchesSelectedCourse &&
          matchesEnrollment &&
          matchesAge
      };

    })
    .filter((course) => course.shouldDisplay);


  // RESET FILTERS

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCourse('All Courses');
    setMinAge('');
    setMaxAge('');
    setMinEnrolled('');
  };

  const activeFilterCount = [
    selectedCourse !== 'All Courses',
    minAge !== '',
    maxAge !== '',
    minEnrolled !== ''
  ].filter(Boolean).length;

  const hasActiveCriteria =
    searchTerm.trim() !== '' || activeFilterCount > 0;


  // EXPORT HELPERS

  const getExportRows = () => {

    return filteredCourses.flatMap((course) => {

      const displayStudents = course.students.length > 0
        ? course.students
        : [null];

      return displayStudents.map((student) => ({

        'Course Name': course.name,
        'Students Enrolled': course.count,
        'Student': student?.name || '',
        'Email': student?.email || '',
        'Age': student?.age ?? ''

      }));

    });

  };


  const getExportDate = () => {

    const today = new Date();

    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  };


  // CSV EXPORT

  const handleExportCSV = () => {

    const rows = getExportRows();

    if (rows.length === 0) {
      alert('No course records available to export.');
      return;
    }

    const headers = [
      'Course Name',
      'Students Enrolled',
      'Student',
      'Email',
      'Age'
    ];

    const escapeCSV = (value) => {

      let text = String(value ?? '');

      // Prevent spreadsheet formula injection
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;

    };

    const csvContent = [
      headers,
      ...rows.map((row) =>
        headers.map((header) => row[header])
      )
    ]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\r\n');

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download = `StudentHub_Courses_${getExportDate()}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  };


  // EXCEL EXPORT

  const handleExportExcel = () => {

    const rows = getExportRows();

    if (rows.length === 0) {
      alert('No course records available to export.');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);

    worksheet['!cols'] = [
      { wch: 30 },
      { wch: 20 },
      { wch: 28 },
      { wch: 32 },
      { wch: 10 }
    ];

    worksheet['!autofilter'] = {
      ref: worksheet['!ref']
    };

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Course Records'
    );

    XLSX.writeFile(
      workbook,
      `StudentHub_Courses_${getExportDate()}.xlsx`
    );

  };


  // PDF EXPORT

  const handleExportPDF = () => {

    const rows = getExportRows();

    if (rows.length === 0) {
      alert('No course records available to export.');
      return;
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(20);
    doc.setTextColor(37, 99, 235);
    doc.text('StudentHub', 14, 18);

    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text('Course Records Report', 14, 27);

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);

    doc.text(
      `Generated On: ${new Date().toLocaleDateString()}`,
      14,
      35
    );

    doc.text(
      `Total Courses: ${filteredCourses.length}`,
      14,
      41
    );

    const studentCount = rows.filter(
      (row) => row.Student !== ''
    ).length;

    doc.text(
      `Student Records: ${studentCount}`,
      14,
      47
    );

    const headers = [
      'Course Name',
      'Students Enrolled',
      'Student',
      'Email',
      'Age'
    ];

    const tableRows = rows.map((row) =>
      headers.map((header) => row[header])
    );

    autoTable(doc, {

      head: [headers],
      body: tableRows,

      startY: 54,
      theme: 'grid',

      styles: {
        fontSize: 9,
        cellPadding: 3,
        overflow: 'linebreak'
      },

      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontStyle: 'bold'
      },

      alternateRowStyles: {
        fillColor: [241, 245, 249]
      },

      margin: {
        left: 14,
        right: 14
      }

    });

    doc.save(
      `StudentHub_Courses_${getExportDate()}.pdf`
    );

  };


  // DISPLAY PAGE

  return (

    <main className="dashboard">

      {/* TOPBAR */}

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


      {/* WELCOME SECTION */}

      <section className="welcome-section">

        <div>
          <p className="welcome-label">COURSE MANAGEMENT</p>

          <h1>All Courses</h1>

          <p>
            Manage courses and monitor enrolled students.
          </p>
        </div>

        <button
          className="add-student-btn"
          onClick={() => setShowAddCourseModal(true)}
        >
          <Plus size={18} />
          Add Course
        </button>

      </section>


      {/* COURSE RECORDS */}

      <section className="students-section">

        <div className="section-header">

          <div>
            <h2>Course Records</h2>

            <p>
              View courses and their enrolled students.
            </p>
          </div>


          {/* SEARCH, FILTER AND EXPORT */}

          <div className="students-toolbar">


            {/* SEARCH */}

            <div className="search-box">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search course, student or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>


            {/* FILTER */}

            <div className="toolbar-dropdown">

              <button
                className="toolbar-btn"
                onClick={() => {
                  setShowFilterMenu(!showFilterMenu);
                  setShowExportMenu(false);
                }}
                aria-expanded={showFilterMenu}
              >

                <SlidersHorizontal size={17} />

                Filter

                {activeFilterCount > 0 && (
                  <span className="filter-count">
                    {activeFilterCount}
                  </span>
                )}

                <ChevronDown size={15} />

              </button>


              {showFilterMenu && (

                <div className="filter-popover">

                  <div className="popover-header">

                    <h3>Filter Courses</h3>

                    <button
                      className="popover-close"
                      onClick={() => setShowFilterMenu(false)}
                    >
                      ×
                    </button>

                  </div>


                  {/* COURSE NAME */}

                  <div className="filter-group">

                    <label>Course Name</label>

                    <select
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                    >

                      <option value="All Courses">
                        All Courses
                      </option>

                      {groupedCourses.map((course) => (

                        <option
                          key={course.id}
                          value={course.name}
                        >
                          {course.name}
                        </option>

                      ))}

                    </select>

                  </div>


                  {/* AGE RANGE */}

                  <div className="filter-group">

                    <label>Age Range</label>

                    <div className="age-inputs">

                      <input
                        type="number"
                        placeholder="Min"
                        min="0"
                        value={minAge}
                        onChange={(e) => setMinAge(e.target.value)}
                      />

                      <span>to</span>

                      <input
                        type="number"
                        placeholder="Max"
                        min="0"
                        value={maxAge}
                        onChange={(e) => setMaxAge(e.target.value)}
                      />

                    </div>

                  </div>


                  {/* MINIMUM ENROLLMENT */}

                  <div className="filter-group">

                    <label>Minimum Students Enrolled</label>

                    <div className="age-inputs">

                      <input
                        type="number"
                        placeholder="Minimum students"
                        min="0"
                        value={minEnrolled}
                        onChange={(e) => setMinEnrolled(e.target.value)}
                      />

                    </div>

                  </div>


                  {/* FILTER ACTIONS */}

                  <div className="filter-actions">

                    <button onClick={resetFilters}>
                      Reset
                    </button>

                    <button
                      className="apply-filter-btn"
                      onClick={() => setShowFilterMenu(false)}
                    >
                      Done
                    </button>

                  </div>

                </div>

              )}

            </div>


            {/* EXPORT */}

            <div className="toolbar-dropdown">

              <button
                className="toolbar-btn export-btn"
                onClick={() => {
                  setShowExportMenu(!showExportMenu);
                  setShowFilterMenu(false);
                }}
                aria-expanded={showExportMenu}
              >

                <Download size={17} />

                Export

                <ChevronDown size={15} />

              </button>


              {showExportMenu && (

                <div className="export-menu">

                  <button
                    onClick={() => {
                      handleExportCSV();
                      setShowExportMenu(false);
                    }}
                  >
                    <FileText size={17} />
                    <span>Export as CSV</span>
                  </button>

                  <button
                    onClick={() => {
                      handleExportExcel();
                      setShowExportMenu(false);
                    }}
                  >
                    <FileSpreadsheet size={17} />
                    <span>Export as Excel</span>
                  </button>

                  <button
                    onClick={() => {
                      handleExportPDF();
                      setShowExportMenu(false);
                    }}
                  >
                    <FileText size={17} />
                    <span>Export as PDF</span>
                  </button>

                </div>

              )}

            </div>


            {/* MANUAL RESET */}

            <button
              className="toolbar-btn reset-btn"
              onClick={resetFilters}
              disabled={!hasActiveCriteria}
              title="Reset search and filters"
            >

              <RotateCcw size={16} />
              Reset

            </button>

          </div>

        </div>


        {/* COURSES TABLE */}

        <div className="table-container courses-table-container">

          <table className="courses-table">

            <thead>

              <tr>
                <th>ACTION</th>
                <th>COURSE NAME</th>
                <th>STUDENTS ENROLLED</th>
                <th>STUDENT</th>
                <th>EMAIL</th>
                <th>AGE</th>
              </tr>

            </thead>


            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="6">Loading courses...</td>
                </tr>

              ) : filteredCourses.length === 0 ? (

                <tr>
                  <td colSpan="6">No courses found.</td>
                </tr>

              ) : (

                filteredCourses.map((course) => {

                  const displayStudents = course.students.length > 0
                    ? course.students
                    : [null];

                  return displayStudents.map((student, index) => (

                    <tr
                      key={`${course.id}-${student?.id ?? 'empty'}`}
                      className={
                        index === 0 ? 'course-group-start' : ''
                      }
                    >

                      {/* COURSE ACTION */}

                      {index === 0 && (

                        <>

                          <td
                            rowSpan={displayStudents.length}
                            className="course-action-cell"
                          >

                            <button
                              type="button"
                              className="course-action-btn"
                              title={`Manage ${course.name}`}
                              aria-label={`Manage ${course.name}`}
                              onClick={() =>
                                setSelectedCourseForManagement(course)
                              }
                            >
                              <Pencil size={18} />
                            </button>

                          </td>


                          {/* COURSE NAME */}

                          <td rowSpan={displayStudents.length}>

                            <div className="student-info">

                              <div className="student-avatar">
                                <BookOpen size={18} />
                              </div>

                              <h4>{course.name}</h4>

                            </div>

                          </td>


                          {/* ENROLLMENT COUNT */}

                          <td rowSpan={displayStudents.length}>

                            <span className="course-count">

                              <GraduationCap size={16} />

                              {course.count}

                            </span>

                          </td>

                        </>

                      )}


                      {/* STUDENT DETAILS */}

                      <td>

                        {student ? (

                          <div className="student-info">

                            <div className="student-avatar">
                              {student.name?.charAt(0).toUpperCase()}
                            </div>

                            <h4>{student.name}</h4>

                          </div>

                        ) : (

                          'No students enrolled'

                        )}

                      </td>


                      <td>
                        {student?.email || '—'}
                      </td>


                      <td>
                        {student?.age ?? '—'}
                      </td>

                    </tr>

                  ));

                })

              )}

            </tbody>

          </table>

        </div>

      </section>


      {/* ADD COURSE MODAL */}

      {showAddCourseModal && (

        <AddCourseModal

          onClose={() => setShowAddCourseModal(false)}

          onCourseAdded={() => {
            setShowAddCourseModal(false);
            fetchCourses();
          }}

        />

      )}


      {/* COURSE MANAGEMENT MODAL */}

      {selectedCourseForManagement && (

        <CourseManagementModal

          course={selectedCourseForManagement}

          onClose={() => setSelectedCourseForManagement(null)}

          onCourseUpdated={() => {
            setSelectedCourseForManagement(null);
            fetchCourses();
          }}

          onCourseDeleted={() => {
            setSelectedCourseForManagement(null);
            fetchCourses();
          }}

        />

      )}

    </main>

  );

}

export default Courses;