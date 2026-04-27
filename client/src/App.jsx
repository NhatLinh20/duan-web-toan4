import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import ExamsPage from './pages/ExamsPage';
import ExamCreatePage from './pages/ExamCreatePage';
import ExamTakePage from './pages/ExamTakePage';
import ExamResultPage from './pages/ExamResultPage';
import useAuthStore from './store/useAuthStore';

// Admin imports
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsersPage from './pages/AdminUsersPage';

function App() {
  const { user, logout } = useAuthStore();
  const canCreateExam = user && (user.role === 'teacher' || user.role === 'admin');

  return (
    <Router>
      <Routes>
        {/* Public/Student Routes with Header & Footer */}
        <Route
          path="/*"
          element={
            <div className="min-h-screen flex flex-col">
              <header className="bg-white border-b border-gray-100 px-4 py-1">
                <div className="container mx-auto flex justify-between items-center">
                  <Link to="/" className="text-xl font-bold text-primary">Li-Math</Link>
                  <nav className="space-x-3 flex items-center">
                    <Link to="/" className="text-sm text-gray-600 hover:text-primary font-medium transition-colors">Khóa học</Link>
                    <Link to="/exams" className="text-sm text-gray-600 hover:text-primary font-medium transition-colors">Luyện đề</Link>
                    
                    {user ? (
                      <div className="flex items-center space-x-3">
                        {user.role === 'admin' && (
                          <Link to="/admin" className="text-xs font-bold text-slate-800 hover:text-primary transition-colors">Admin</Link>
                        )}
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                          {user.name}
                        </span>
                        <button 
                          onClick={logout}
                          className="text-xs text-gray-600 hover:text-red-500 font-medium transition-colors"
                        >
                          Đăng xuất
                        </button>
                      </div>
                    ) : (
                      <Link 
                        to="/auth" 
                        className="bg-primary text-white px-5 py-2 rounded-xl hover:bg-primary-dark transition-colors font-medium shadow-sm shadow-primary/30"
                      >
                        Đăng nhập
                      </Link>
                    )}
                  </nav>
                </div>
              </header>

              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<CoursesPage />} />
                  <Route path="/courses" element={<CoursesPage />} />
                  <Route path="/courses/:id" element={<CourseDetailPage />} />
                  <Route path="/exams" element={<ExamsPage />} />
                  <Route
                    path="/exams/create"
                    element={canCreateExam ? <ExamCreatePage /> : <Navigate to={user ? "/exams" : "/auth"} replace />}
                  />
                  <Route path="/exams/:id/take" element={<ExamTakePage />} />
                  <Route path="/exams/:id/result" element={<ExamResultPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                </Routes>
              </main>

              <footer className="py-2 text-center text-gray-400 text-xs border-t border-gray-100 mt-auto bg-white/50">
                &copy; 2026 Li-Math. Tối ưu hóa trải nghiệm học tập.
              </footer>
            </div>
          }
        />

        {/* Admin Routes with Sidebar Layout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="exams" element={<ExamsPage isAdmin={true} />} />
          <Route path="exams/create" element={<ExamCreatePage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
