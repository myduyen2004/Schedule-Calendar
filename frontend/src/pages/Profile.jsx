import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

function Profile() {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [errors, setErrors] = useState({
    email: '',
    bio: ''
  });

  // Khởi tạo state bằng dữ liệu của user hiện tại
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    bio: user?.bio || '',
    avatar: user?.avatar || ''
  });

  // Khi user thay đổi thì update lại formData (khi mới load lên)
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        username: user.username || prev.username,
        email: user.email || prev.email,
        bio: user.bio || prev.bio,
        avatar: user.avatar || prev.avatar
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          avatar: reader.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const validateForm = () => {
    let newErrors = { email: '', bio: '' };
    let isValid = true;
    if (formData.email && !formData.email.includes('@')) {
      newErrors.email = 'Email không hợp lệ (phải chứa ký tự @)';
      isValid = false;
    }
    
    // Bỏ qua check bio hoặc cho phép bio ngắn hơn nếu muốn, giữ nguyên hiện tại là >10
    if (formData.bio && formData.bio.length > 0 && formData.bio.length < 10) {
      newErrors.bio = 'Giới thiệu bản thân phải dài ít nhất 10 ký tự';
      isValid = false;
    }
    // Cập nhật state lỗi để hiển thị ra màn hình
    setErrors(newErrors);
    return isValid; // Trả về true nếu không có lỗi, false nếu có lỗi
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Gọi hàm kiểm tra
    if (!validateForm()) {
      return; // Dừng lại ngay lập tức nếu form có lỗi!
    }

    setIsLoading(true);
    try {
      // Cập nhật lên context (và backend qua api)
      await updateProfile({
        email: formData.email,
        bio: formData.bio,
        avatar: formData.avatar
      });
      alert('Cập nhật Profile thành công!');
    } catch (error) {
      alert('Cập nhật Profile thất bại. Vui lòng thử lại!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="main-content" style={{ padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div className="auth-card" style={{ width: '100%', maxWidth: '600px', margin: '0' }}>
        <h2>Hồ Sơ Cá Nhân</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', textAlign: 'center' }}>
          Cập nhật thông tin tài khoản của bạn
        </p>

        <form onSubmit={handleSubmit}>
          {/* Avatar Section */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
            <div 
              className="avatar-container"
              style={{ 
                width: '100px', 
                height: '100px', 
                borderRadius: '50%', 
                backgroundColor: '#f3f4f6', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                overflow: 'hidden',
                cursor: 'pointer',
                marginBottom: '1rem',
                border: '2px dashed #d1d5db',
                position: 'relative'
              }}
              onClick={triggerFileInput}
              title="Nhấn để thay đổi Avatar"
            >
              {formData.avatar ? (
                <img src={formData.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '40px' }}>👩</span>
              )}
              <div style={{
                position: 'absolute',
                bottom: '0',
                left: '0',
                right: '0',
                background: 'rgba(0,0,0,0.5)',
                color: 'white',
                fontSize: '0.7rem',
                textAlign: 'center',
                padding: '4px 0',
                opacity: '0',
                transition: 'opacity 0.2s'
              }} className="avatar-hover-text">
                Thay đổi
              </div>
            </div>
            <input 
              type="file" 
              accept="image/*" 
              style={{ display: 'none' }} 
              ref={fileInputRef}
              onChange={handleAvatarChange}
            />
          </div>

          <div className="auth-form-group">
            <label>Tên đăng nhập</label>
            <input 
              type="text" 
              name="username"
              className="auth-input" 
              value={formData.username}
              onChange={handleChange}
              disabled // Không cho sửa username
              style={{ background: '#f3f4f6', cursor: 'not-allowed' }}
            />
          </div>

          <div className="auth-form-group">
            <label>Email liên hệ</label>
            <input 
              type="email" 
              name="email"
              className="auth-input" 
              placeholder="Nhập địa chỉ email..." 
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <p style={{ color: 'red', fontSize: '0.8rem', marginTop: '0.5rem' }}>{errors.email}</p>}
          </div>

          <div className="auth-form-group">
            <label>Giới thiệu bản thân (Bio)</label>
            <textarea 
              name="bio"
              className="auth-input" 
              placeholder="Viết vài dòng giới thiệu..." 
              value={formData.bio}
              onChange={handleChange}
              rows="4"
              style={{ resize: 'vertical' }}
            />
            {errors.bio && <p style={{ color: 'red', fontSize: '0.8rem', marginTop: '0.5rem' }}>{errors.bio}</p>}

          </div>
          <button type="submit" className="auth-button" disabled={isLoading}>
            {isLoading ? 'Đang lưu...' : 'Lưu Thay Đổi'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;
