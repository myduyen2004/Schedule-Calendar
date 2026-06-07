import { createContext, useState, useContext, useEffect } from 'react';
import userService from '../services/userService';

// 1. Tạo một cái "Kho" rỗng
const AuthContext = createContext(null);

// 2. Tạo một cái nhà kho (Provider) để bọc các Component con lại
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // Khi ứng dụng vừa bật lên, kiểm tra xem có token trong máy không
  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const email = localStorage.getItem('email') || '';
    const bio = localStorage.getItem('bio') || '';
    const avatar = localStorage.getItem('avatar') || '';
    
    if (token && username) {
      setUser({ token, username, email, bio, avatar });
      // Tùy chọn: gọi api lấy lại profile mới nhất
      userService.getProfile().then(data => {
        if (data) {
          const updatedUser = { token, username, email: data.email, bio: data.bio, avatar: data.avatar };
          setUser(updatedUser);
          localStorage.setItem('email', data.email || '');
          localStorage.setItem('bio', data.bio || '');
          localStorage.setItem('avatar', data.avatar || '');
        }
      }).catch(err => console.error("Could not fetch latest profile", err));
    }
  }, []);

  // Hàm gọi khi đăng nhập thành công
  const login = (token, username, email = '', bio = '', avatar = '') => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    if (email) localStorage.setItem('email', email);
    if (bio) localStorage.setItem('bio', bio);
    if (avatar) localStorage.setItem('avatar', avatar);

    setUser({ 
      token, 
      username, 
      email,
      bio,
      avatar
    });
  };

  // Hàm cập nhật Profile lên Backend và lưu Local
  const updateProfile = async (newData) => {
    try {
      // Gọi API cập nhật backend
      const updatedData = await userService.updateProfile(newData);
      
      // Sau khi API thành công, cập nhật state và localStorage
      setUser((prev) => {
        const updated = { ...prev, ...newData, ...updatedData };
        if (updated.email !== undefined) localStorage.setItem('email', updated.email || '');
        if (updated.bio !== undefined) localStorage.setItem('bio', updated.bio || '');
        if (updated.avatar !== undefined) localStorage.setItem('avatar', updated.avatar || '');
        return updated;
      });
      return true; // Thành công
    } catch (error) {
      console.error("Cập nhật profile thất bại:", error);
      throw error;
    }
  };

  // Hàm gọi khi đăng xuất
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    // Có thể không xoá email, bio, avatar để lần sau đăng nhập lại username cũ vẫn thấy (hoặc xoá tuỳ logic)
    setUser(null);
  };

  // Những đồ đạc muốn cho các Component con mượn xài
  const value = {
    user,
    login,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Tạo một cái máy hút (Custom Hook) để lấy đồ từ trong Kho ra cho lẹ
export const useAuth = () => {
  return useContext(AuthContext);
};
