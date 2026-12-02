import { Route, Routes } from 'react-router-dom'
import { RequireAuth, RequireRole } from './components/auth/ProtectedRoute.jsx'
import Layout from './components/layout/Layout.jsx'
import AddEmployeePage from './pages/AddEmployeePage.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DepartmentDetailsPage from './pages/DepartmentDetailsPage.jsx'
import DepartmentsPage from './pages/DepartmentsPage.jsx'
import EditEmployeePage from './pages/EditEmployeePage.jsx'
import EmployeeDashboardPage from './pages/EmployeeDashboardPage.jsx'
import EmployeeDetailsPage from './pages/EmployeeDetailsPage.jsx'
import EmployeesPage from './pages/EmployeesPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route element={<RequireRole role="Admin" />}>
            <Route index element={<DashboardPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="employees/new" element={<AddEmployeePage />} />
            <Route path="employees/:id" element={<EmployeeDetailsPage />} />
            <Route path="employees/:id/edit" element={<EditEmployeePage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="departments/:id" element={<DepartmentDetailsPage />} />
          </Route>

          <Route element={<RequireRole role="Employee" />}>
            <Route path="me" element={<EmployeeDashboardPage />} />
          </Route>

          <Route path="account/password" element={<ChangePasswordPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
