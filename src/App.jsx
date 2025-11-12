import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import UploadStudentsPage from './pages/UploadStudentsPage';
import CreateRoomPage from './pages/CreateRoomPage';
import ArrangeSeatsPage from './pages/ArrangeSeatsPage';
import ScannerPage from './pages/ScannerPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/upload-students"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UploadStudentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-room"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CreateRoomPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/arrange-seats"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ArrangeSeatsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/rooms"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CreateRoomPage />
              </ProtectedRoute>
            }
          />

          {/* Teacher Routes */}
          <Route
            path="/teacher/scanner"
            element={
              <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                <ScannerPage />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
