import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import { FiUser, FiLock } from 'react-icons/fi';
import { useGoogleLogin } from '@react-oauth/google';
import FacebookLoginModule from 'react-facebook-login/dist/facebook-login-render-props';
const FacebookLogin = FacebookLoginModule.default || FacebookLoginModule;

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const data = await authService.login(username, password);
      login(data.accessToken, data.username, data.email, data.bio, data.avatar);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Tên đăng nhập hoặc mật khẩu sai');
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
        setError("Đăng nhập Google thất bại.");
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setError("Đăng nhập Google bị lỗi.");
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
        setError("Đăng nhập Facebook thất bại.");
      } finally {
        setIsLoading(false);
      }
    } else {
      setError("Đăng nhập Facebook bị hủy hoặc lỗi.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card-split">
        
        {/* Left Side: Form */}
        <div className="auth-form-side">
          <h2>Xin chào!</h2>
          <p className="auth-subtitle">Đăng nhập vào tài khoản của bạn</p>
          
          {error && <p style={{ color: 'red', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</p>}
          
          <form onSubmit={handleLogin}>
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
            
            <div className="auth-form-options">
              <label className="remember-me">
                <input type="checkbox" /> Ghi nhớ tôi
              </label>
              <a href="#" className="forgot-password">Quên mật khẩu?</a>
            </div>

            <button type="submit" className="auth-button-modern" disabled={isLoading}>
              {isLoading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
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
            Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
          </div>
        </div>

        {/* Right Side: Banner */}
        <div className="auth-banner-side">
          <div className="banner-content">
            <h2>Welcome Back!</h2>
            <p>
              Quản lý công việc hiệu quả hơn cùng chúng tôi. 
              Hãy đăng nhập để tiếp tục trải nghiệm các tính năng tuyệt vời!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
