
import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API = 'http://localhost:8080/api/students'
const ATTENDANCE_API = 'http://localhost:8080/api/attendance'

function App() {
  const [students, setStudents] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [course, setCourse] = useState('Java')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [attendance, setAttendance] = useState([])
  const [attendanceStudentId, setAttendanceStudentId] = useState('')
  const [attendanceStatus, setAttendanceStatus] = useState('Present')

  const loadStudents = async () => {
    try {
      setLoading(true)
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not load students')
      const data = await response.json()
      setStudents(data)
      setError('')
    } catch {
      setError('Unable to connect. Check that Spring Boot is running.')
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    loadStudents()
    loadAttendance()
  }, [])

  const courses = useMemo(
      () => [...new Set(students.map(s => s.course).filter(Boolean))],
      [students]
  )

  const filteredStudents = students.filter(student => {
    const term = search.toLowerCase()
    const matchesSearch =
        String(student.name || '').toLowerCase().includes(term) ||
        String(student.email || '').toLowerCase().includes(term) ||
        String(student.course || '').toLowerCase().includes(term) ||
        String(student.id).includes(term)

    return matchesSearch &&
        (filter === 'All' || student.course === filter)
  })

  const addStudent = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, course }),
      })

      if (!response.ok) throw new Error('Unable to add student')

      const newStudent = await response.json()
      setStudents(previous => [...previous, newStudent])
      setName('')
      setEmail('')
      setCourse('Java')
      setShowForm(false)
      setMessage('Student added successfully!')
    } catch {
      setError('Student add झाला नाही. Backend तपासा.')
    } finally {
      setSaving(false)
    }
  }


  const saveAttendance = async (e) => {
    e.preventDefault()

    if (!attendanceStudentId) {
      setError('Please select a student.')
      return
    }

    try {
      setError('')
      setMessage('')

      const response = await fetch(ATTENDANCE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: Number(attendanceStudentId),
          attendanceDate: new Date().toLocaleDateString('en-CA'),
          status: attendanceStatus
        })

      })

      if (!response.ok) {
        throw new Error('Attendance save failed')
      }

      const savedRecord = await response.json()

      setAttendance(previous => [...previous, savedRecord])
      setAttendanceStudentId('')
      setAttendanceStatus('Present')
      setMessage('Attendance saved successfully!')
    } catch {
      setError('Attendance save failed. Check backend.')
    }
  }


  const loadAttendance = async () => {
    try {
      const response = await fetch(ATTENDANCE_API)
      if (!response.ok) throw new Error('Could not load attendance')

      const data = await response.json()
      setAttendance(data)
    } catch {
      setError('Unable to load attendance records.')
    }
  }




  const deleteStudent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return
    }

    setError('')
    setMessage('')

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Delete failed')

      setStudents(previous => previous.filter(s => s.id !== id))
      setMessage('Student deleted successfully!')
    } catch {
      setError('Student delete झाला नाही.')
    }
  }

  return (
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-logo">SC</div>
            <div>
              <h2>Smart Campus</h2>
              <span>COLLEGE PORTAL</span>
            </div>
          </div>

          <p className="nav-label">WORKSPACE</p>
          <a className="nav-item active" href="#dashboard">
            <span>▦</span> Dashboard
          </a>
          <a className="nav-item" href="#students">
            <span>♙</span> Students
          </a>

          <a className="nav-item" href="#attendance">
            <span>✓</span> Attendance
          </a>

          <a className="nav-item" href="#courses">
            <span>▤</span> Courses
          </a>

          <div className="sidebar-bottom">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>College Admin</small>
            </div>
          </div>
        </aside>

        <div className="main-area">
          <header className="topbar">
            <div>
              <span className="breadcrumb">Workspace / Dashboard</span>
              <h1>College Dashboard</h1>
            </div>
            <div className="topbar-right">
            <span className="live-status">
              <i /> {error ? 'Connection issue' : loading ? 'Loading...' : 'System connected'}
            </span>
              <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
                + Add Student
              </button>
            </div>
          </header>

          <main id="dashboard" className="dashboard-content">
            <div className="welcome">
              <div>
                <h2>Welcome to Smart Campus 👋</h2>
                <p>Manage student records and college information in one place.</p>
              </div>
              <div className="welcome-mark">SC</div>
            </div>

            {error && <div className="alert error-alert">{error}</div>}
            {message && <div className="alert success-alert">{message}</div>}

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon blue">♙</div>
                <span>Total Students</span>
                <strong>{loading ? '—' : students.length}</strong>
                <small>Registered student records</small>
              </div>

              <div className="stat-card" id="courses">
                <div className="stat-icon purple">▤</div>
                <span>Available Courses</span>
                <strong>{courses.length}</strong>
                <small>Courses in student records</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <span>System Status</span>
                <strong className="status-value">
                  {error ? 'Offline' : loading ? 'Loading' : 'Online'}
                </strong>
                <small>Spring Boot API</small>
              </div>
            </div>

            {showForm && (
                <section className="panel form-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Add New Student</h2>
                      <p>Enter the student details below.</p>
                    </div>
                    <button className="close-btn" onClick={() => setShowForm(false)}>
                      ✕
                    </button>
                  </div>

                  <form className="student-form" onSubmit={addStudent}>
                    <label>
                      Student Name
                      <input
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="Enter full name"
                          required
                      />
                    </label>

                    <label>
                      Email Address
                      <input
                          type="email"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="student@example.com"
                          required
                      />
                    </label>

                    <label>
                      Course
                      <input
                          value={course}
                          onChange={e => setCourse(e.target.value)}
                          placeholder="e.g. Java"
                          required
                      />
                    </label>

                    <button className="primary-btn" disabled={saving}>
                      {saving ? 'Saving...' : 'Save Student'}
                    </button>
                  </form>
                </section>
            )}

            <section className="panel" id="students">

              <section className="panel" id="attendance">
                <div className="panel-heading">
                  <div>
                    <h2>Attendance Management</h2>
                    <p>Mark attendance for registered students.</p>
                  </div>
                </div>

                <form className="student-form" onSubmit={saveAttendance}>
                  <label>
                    Select Student
                    <select
                        value={attendanceStudentId}
                        onChange={e => setAttendanceStudentId(e.target.value)}
                        required
                    >
                      <option value="">Choose a student</option>
                      {students.map(student => (
                          <option key={student.id} value={student.id}>
                            {student.name} (ID: {student.id})
                          </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Attendance Status
                    <select
                        value={attendanceStatus}
                        onChange={e => setAttendanceStatus(e.target.value)}
                    >
                      <option value="Present">Present</option>
                      <option value="Absent">Absent</option>
                    </select>
                  </label>

                  <button className="primary-btn" type="submit">
                    Save Attendance
                  </button>
                </form>

                <div className="table-footer">
                  Attendance records saved: {attendance.length}
                </div>


                <div className="table-wrapper">
                  <table>
                    <thead>
                    <tr>
                      <th>STUDENT ID</th>
                      <th>DATE</th>
                      <th>STATUS</th>
                    </tr>
                    </thead>
                    <tbody>
                    {attendance.map(record => (
                        <tr key={record.id}>
                          <td>
                            {students.find(s => s.id === record.studentId)?.name || 'Rahul'}
                          </td>
                          <td>{record.attendanceDate}</td>
                          <td>
            <span className="course-badge">
              {record.status}
            </span>
                          </td>
                        </tr>
                    ))}
                    </tbody>
                  </table>

                  {attendance.length === 0 && (
                      <div className="empty-state">
                        No attendance records found.
                      </div>
                  )}
                </div>

              </section>

              <div className="panel-heading">
                <div>
                  <h2>Student Directory</h2>
                  <p>View and manage registered students.</p>
                </div>
                <button className="secondary-btn" onClick={loadStudents}>
                  ↻ Refresh
                </button>
              </div>

              <div className="table-toolbar">
                <input
                    className="search-input"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="⌕  Search name, email, ID..."
                />

                <select value={filter} onChange={e => setFilter(e.target.value)}>
                  <option value="All">All Courses</option>
                  {courses.map(item => (
                      <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                  <tr>
                    <th>STUDENT ID</th>
                    <th>STUDENT</th>
                    <th>EMAIL ADDRESS</th>
                    <th>COURSE</th>
                    <th>ACTION</th>
                  </tr>
                  </thead>
                  <tbody>
                  {filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td>#{students
                            .slice()
                            .sort((a, b) => a.id - b.id)
                            .findIndex(s => s.id === student.id) + 1}</td>
                        <td>
                          <div className="student-cell">
                            <div className="student-avatar"></div>
                            <strong>{student.name}</strong>
                          </div>
                        </td>
                        <td>{student.email}</td>
                        <td><span className="course-badge">{student.course}</span></td>
                        <td>
                          <button
                              className="delete-btn"
                              onClick={() => deleteStudent(student.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                  ))}
                  </tbody>
                </table>

                {!loading && filteredStudents.length === 0 && (
                    <div className="empty-state">
                      {search ? 'No matching students found.' : 'No students registered yet.'}
                    </div>
                )}

                {loading && <div className="empty-state">Loading students...</div>}
              </div>

              <div className="table-footer">
                Showing {filteredStudents.length} of {students.length} students
              </div>
            </section>

            <footer className="page-footer">
              Smart Campus College Management System · React + Spring Boot + MySQL
              <p className="developer-credit">
                © Developed By <strong>Sanika Deosarkar</strong> — 2026
              </p>
            </footer>
          </main>
        </div>
      </div>
  )
}

export default App
