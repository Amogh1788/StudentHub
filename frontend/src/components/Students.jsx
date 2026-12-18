import {
  Search,
  Plus,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Download,
  ChevronDown,
  RotateCcw,
  FileText,
  FileSpreadsheet,
} from 'lucide-react';

import { useState, useEffect } from 'react';
import API from '../services/api';

import AddStudentModal from './AddStudentModal';
import EditStudentModal from './EditStudentModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function Students({ onNavigate }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');

  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');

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

  // Available courses
  const courses = [
    ...new Set(students.map((student) => student.course).filter(Boolean)),
  ];

  // Search and filtering
  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      student.name?.toLowerCase().includes(search) ||
      student.email?.toLowerCase().includes(search) ||
      student.course?.toLowerCase().includes(search);

    const age = Number(student.age);

    const matchesCourse =
      selectedCourse === 'All Courses' ||
      student.course === selectedCourse;

    const matchesMinAge =
      minAge === '' || age >= Number(minAge);

    const matchesMaxAge =
      maxAge === '' || age <= Number(maxAge);

    return (
      matchesSearch &&
      matchesCourse &&
      matchesMinAge &&
      matchesMaxAge
    );
  });

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCourse('All Courses');
    setMinAge('');
    setMaxAge('');
  };

  const handleExportCSV = () => {
  if (filteredStudents.length === 0) {
    alert('No student records available to export.');
    return;
  }

  const headers = [
    'Student ID',
    'Name',
    'Email',
    'Course',
    'Age',
    'Status'
  ];

  const escapeCSV = (value) => {
    let text = String(value ?? '');

    // Prevent spreadsheet formula injection
    if (/^[\s]*[=+\-@]/.test(text)) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  const rows = filteredStudents.map((student) => [
    student.id,
    student.name,
    student.email,
    student.course,
    student.age,
    'Active'
  ]);

  const csvContent = [
    headers,
    ...rows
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

  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  link.download = `StudentHub_Students_${date}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
  const handleExportExcel = () => {
  if (filteredStudents.length === 0) {
    alert('No student records available to export.');
    return;
  }

  // Prepare student data
  const excelData = filteredStudents.map((student) => ({
    'Student ID': student.id,
    'Name': student.name,
    'Email': student.email,
    'Course': student.course,
    'Age': student.age,
    'Status': 'Active'
  }));

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 12 },
    { wch: 25 },
    { wch: 30 },
    { wch: 25 },
    { wch: 10 },
    { wch: 12 }
  ];

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Student Records'
  );

  // Generate filename
  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Download Excel file
  XLSX.writeFile(
    workbook,
    `StudentHub_Students_${date}.xlsx`
  );
};

  const handleExportPDF = () => {
  if (filteredStudents.length === 0) {
    alert('No student records available to export.');
    return;
  }

  // Create PDF document in landscape orientation
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // Report title
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
  doc.text('StudentHub', 14, 18);

  // Report subtitle
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 40);
  doc.text('Student Records Report', 14, 27);

  // Report information
  const today = new Date();

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);

  doc.text(
    `Generated On: ${today.toLocaleDateString()}`,
    14,
    35
  );

  doc.text(
    `Total Students: ${filteredStudents.length}`,
    14,
    41
  );

  // Table headers
  const headers = [
    'Student ID',
    'Name',
    'Email',
    'Course',
    'Age',
    'Status'
  ];

  // Prepare student records
  const rows = filteredStudents.map((student) => [
    student.id,
    student.name,
    student.email,
    student.course,
    student.age,
    'Active'
  ]);

  // Generate PDF table
  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 48,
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

  // Generate filename
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Download PDF
  doc.save(`StudentHub_Students_${date}.pdf`);
};

  const activeFilterCount = [
    selectedCourse !== 'All Courses',
    minAge !== '',
    maxAge !== '',
  ].filter(Boolean).length;

  const hasActiveCriteria =
  searchTerm.trim() !== '' || activeFilterCount > 0;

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

          {/* SEARCH, FILTER AND EXPORT TOOLBAR */}

          <div className="students-toolbar">

            {/* Search */}
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by name, email or course..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filter */}
            <div className="toolbar-dropdown">

              <button
                className="toolbar-btn"
                onClick={() => {
                  setShowFilterMenu(!showFilterMenu);
                  setShowExportMenu(false);
                }}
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
                    <h3>Filter Students</h3>

                    <button
                      onClick={() => setShowFilterMenu(false)}
                      className="popover-close"
                    >
                      ×
                    </button>
                  </div>

                  <div className="filter-group">
                    <label>Course</label>

                    <select
                      value={selectedCourse}
                      onChange={(e) =>
                        setSelectedCourse(e.target.value)
                      }
                    >
                      <option>All Courses</option>

                      {courses.map((course) => (
                        <option key={course} value={course}>
                          {course}
                        </option>
                      ))}
                    </select>
                  </div>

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

                  <div className="filter-actions">
                    <button
                    className="toolbar-btn reset-btn"
                    onClick={resetFilters}
                    disabled={!hasActiveCriteria}
                    title="Reset search and filters"
                  >
                    <RotateCcw size={16} />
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

            {/* Export */}
            <div className="toolbar-dropdown">

              <button
                className="toolbar-btn export-btn"
                onClick={() => {
                  setShowExportMenu(!showExportMenu);
                  setShowFilterMenu(false);
                }}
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

            {/* Reset */}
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

        <div className="table-container students-table-container">
          <table className="students-table">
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