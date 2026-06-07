import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function IconNav({ toggleSidebar }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{
      width: '60px',
      backgroundColor: '#0a0a0a', // Dark mode background
      borderRight: '1px solid #1f1f1f',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: '20px',
      paddingBottom: '20px',
      gap: '20px',
      zIndex: 100
    }}>
      {/* Logo / App Icon */}
      <div style={{ 
        width: '24px', 
        height: '24px', 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '4px', 
        marginBottom: '20px',
        cursor: 'pointer'
      }} onClick={() => navigate('/dashboard')}>
        <div style={{ backgroundColor: '#8b5cf6', borderRadius: '50%' }}></div> {/* Chấm tím */}
        <div style={{ backgroundColor: '#6b7280', borderRadius: '50%' }}></div> {/* Chấm xám */}
        <div style={{ backgroundColor: '#6b7280', borderRadius: '50%' }}></div> {/* Chấm xám */}
        <div style={{ backgroundColor: '#6b7280', borderRadius: '50%' }}></div> {/* Chấm xám */}
      </div>
      
      {/* Nav Icons */}
      <div style={{ padding: '10px', borderRadius: '12px', backgroundColor: '#e9d5ff', color: '#8b5cf6', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => navigate('/dashboard')} title="Dashboard">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"></path>
        </svg>
      </div>
      
      <div style={{ padding: '10px', color: '#9ca3af', cursor: 'pointer' }}>
        💬
      </div>
      
      <div style={{ padding: '10px', color: '#9ca3af', cursor: 'pointer' }}>
        +
      </div>

      <div style={{ flex: 1 }}></div>

      {/* Avatars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
        <div 
          onClick={() => navigate('/profile')}
          title="Hồ sơ cá nhân"
          style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f3f4f6', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', cursor: 'pointer', border: '1px solid #374151' }}
        >
          {user?.avatar ? (
            <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: '16px' }}>👩</span>
          )}
        </div>
        
        {/* Logout Button */}
        <div onClick={handleLogout} style={{ padding: '8px', color: '#6b7280', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }} title="Đăng xuất">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </div>
      </div>
    </div>
  );
}

export default IconNav;
