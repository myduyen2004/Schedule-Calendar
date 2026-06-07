import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { FiUser, FiLock } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import FacebookLoginModule from 'react-facebook-login/dist/facebook-login-render-props';
const FacebookLogin = FacebookLoginModule.default || FacebookLoginModule;

function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }
    
    setIsLoading(true);
    try {
      await authService.register(username, password);
      setSuccess("Đăng ký thành công! Đang chuyển hướng...");
      setError("");
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Đã xảy ra lỗi khi đăng ký");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setIsLoading(true);
        const data = await authService.socialLogin("GOOGLE", tokenResponse.access_token);
        login(data.accessToken, data.username, data.email, data.bio, data.avatar);
        navigate('/dashboard');
      } catch (err) {
        setError("Đăng ký Google thất bại.");
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setError("Đăng ký Google bị lỗi.");
    }
  });

  const responseFacebook = async (response) => {
    if (response.accessToken) {
      try {
        setIsLoading(true);
        const data = await authService.socialLogin("FACEBOOK", response.accessToken);
        login(data.accessToken, data.username, data.email, data.bio, data.avatar);
        navigate('/dashboard');
      } catch (err) {
        setError("Đăng ký Facebook thất bại.");
      } finally {
        setIsLoading(false);
      }
    } else {
      setError("Đăng ký Facebook bị hủy hoặc lỗi.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card-split">
        
        {/* Left Side: Form */}
        <div className="auth-form-side">
          <h2>Tạo tài khoản!</h2>
          <p className="auth-subtitle">Đăng ký để bắt đầu hành trình</p>
          
          {error && <p style={{ color: 'red', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</p>}
          {success && <p style={{ color: 'green', fontSize: '0.9rem', marginBottom: '1rem' }}>{success}</p>}
          
          <form onSubmit={handleRegister}>
            <div className="auth-form-group">
              <div className="input-with-icon">
                <span className="input-icon"><FiUser /></span>
                <input 
                  type="text" 
                  className="auth-input-modern" 
                  placeholder="Tên đăng nhập" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="auth-form-group">
              <div className="input-with-icon">
                <span className="input-icon"><FiLock /></span>
                <input 
                  type="password" 
                  className="auth-input-modern" 
                  placeholder="Mật khẩu" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-form-group">
              <div className="input-with-icon">
                <span className="input-icon"><FiLock /></span>
                <input 
                  type="password" 
                  className="auth-input-modern" 
                  placeholder="Xác nhận mật khẩu" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="auth-button-modern" disabled={isLoading}>
              {isLoading ? 'ĐANG XỬ LÝ...' : 'ĐĂNG KÝ'}
            </button>
          </form>

          <div className="divider">HOẶC</div>

          <div className="social-login-container">
            <button className="social-btn" onClick={() => handleGoogleSuccess()} disabled={isLoading}>
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" width="20" /> Google
            </button>
            <FacebookLogin
              appId="YOUR_FACEBOOK_APP_ID"
              fields="name,email,picture"
              callback={responseFacebook}
              render={renderProps => (
                <button className="social-btn" onClick={renderProps.onClick} disabled={isLoading}>
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/b8/2021_Facebook_icon.svg" alt="Facebook" width="20" /> Facebook
                </button>
              )}
            />
          </div>

          <div className="auth-link-modern">
            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </div>
        </div>

        {/* Right Side: Banner */}
        <div className="auth-banner-side">
          <div className="banner-content">
            <h2>Tham Gia Ngay!</h2>
            <p>
              Tạo tài khoản để quản lý công việc và tối ưu hóa hiệu suất làm việc của bạn mỗi ngày.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;
