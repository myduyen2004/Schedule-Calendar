import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red' }}>
          <h2>Đã xảy ra lỗi lập trình!</h2>
          <pre>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import './App.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Profile from './pages/Profile';

import Login from './pages/Login';
import MainLayout from './components/MainLayout';
import { ThemeProvider } from './contexts/ThemeContext';

// Tạo một Component nhỏ ngay trong file này để bảo vệ Route Dashboard
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  // Nếu chưa có user thì đá về login, có rồi thì cho vào children (Dashboard)
  return user ? children : <Navigate to="/login" />;
};

// Route dùng cho các trang không cần đăng nhập (Login/Register). Nếu đã đăng nhập thì đá về Dashboard
const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" /> : children;
};

function App() {

  return (
    <ErrorBoundary>
      <ThemeProvider>
      <AuthProvider>
      <Router>
        <>
          <Routes>
            {/* Chuyển hướng mặc định về Login */}
            <Route path="/" element={<Navigate to="/login" />} />
            
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            
            {/* Nested Routes: Bất kỳ đường dẫn nào cũng sẽ được bọc bởi ProtectedRoute và MainLayout */}
            <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Routes>
        </>
      </Router>
      </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
