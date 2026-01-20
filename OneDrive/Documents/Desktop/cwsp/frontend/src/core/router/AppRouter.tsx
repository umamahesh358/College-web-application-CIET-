import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../../features/auth/components/LoginPage';
import ProtectedRoute from '../../features/auth/components/ProtectedRoute';
import { UserRole } from '../../shared/types';

// Layouts
import StudentLayout from '../../shared/layouts/StudentLayout';
import FacultyLayout from '../../shared/layouts/FacultyLayout';

// Student Pages
import StudentDashboard from '../../features/student/components/StudentDashboard';
import DrivesPage from '../../features/placements/components/DrivesPage';
import ApplicationsPage from '../../features/placements/components/ApplicationsPage';
import CoursesPage from '../../features/academic/pages/CoursesPage';
import MyCoursesPage from '../../features/academic/pages/MyCoursesPage';
import StudentCertificatesPage from '../../features/student/pages/StudentCertificatesPage';

// Faculty Pages
import FacultyDashboard from '../../features/faculty/pages/FacultyDashboard';
import CourseManagementPage from '../../features/faculty/pages/CourseManagementPage';
import CertificateApprovalPage from '../../features/faculty/pages/CertificateApprovalPage';

const AppRouter = () => {
    return (
        <Router>
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<Navigate to="/login" replace />} />

                {/* Student Routes */}
                <Route path="/student" element={
                    <ProtectedRoute allowedRoles={['student'] as UserRole[]}>
                        <StudentLayout />
                    </ProtectedRoute>
                }>
                    <Route path="dashboard" element={<StudentDashboard />} />
                    <Route path="placements" element={<DrivesPage />} />
                    <Route path="applications" element={<ApplicationsPage />} />
                    <Route path="courses" element={<CoursesPage />} />
                    <Route path="my-courses" element={<MyCoursesPage />} />
                    <Route path="certificates" element={<StudentCertificatesPage />} />
                    {/* Fallback to dashboard */}
                    <Route path="" element={<Navigate to="dashboard" replace />} />
                </Route>

                {/* Faculty Routes */}
                <Route path="/faculty" element={
                    <ProtectedRoute allowedRoles={['teacher', 'admin', 'hod', 'class_teacher'] as UserRole[]}>
                        <FacultyLayout />
                    </ProtectedRoute>
                }>
                    <Route path="dashboard" element={<FacultyDashboard />} />
                    <Route path="courses/:courseId" element={<CourseManagementPage />} />
                    <Route path="approvals" element={
                        <ProtectedRoute allowedRoles={['class_teacher', 'admin'] as UserRole[]}>
                            <CertificateApprovalPage />
                        </ProtectedRoute>
                    } />
                    {/* Fallback to dashboard */}
                    <Route path="" element={<Navigate to="dashboard" replace />} />
                </Route>

                {/* 404 Route */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
};

export default AppRouter;
