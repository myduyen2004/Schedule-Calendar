import { FaCalendar, FaListUl, FaAdjust, FaCircle, FaCog, FaQuestionCircle } from 'react-icons/fa';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Sidebar() {
  const navigate = useNavigate();
  const { user, logout} = useAuth();

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">D</div>
        Datewise
      </div>
      
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input type="text" placeholder="Search" />
      </div>
      
      <div className="nav-menu">
        <div className="nav-item">
          <FaListUl /> Overview
        </div>
        <div className="nav-item active">
          <FaCalendar /> Calendar
        </div>
        <div className="nav-item">
          <FaListUl /> To do list
        </div>
        
        <div style={{ margin: '2rem 0 1rem 0', fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          THEME
        </div>
        <div className="nav-item">
          <FaCircle style={{color: '#2563eb'}} /> 
          <FaCircle style={{color: '#16a34a'}} /> 
          <FaCircle style={{color: '#ea580c'}} /> 
          <FaCircle style={{color: '#dc2626'}} />
        </div>
        <div className="nav-item">
          <FaAdjust /> Dark mode
          <div style={{ marginLeft: 'auto', width: '36px', height: '20px', background: '#e5e7eb', borderRadius: '10px', position: 'relative' }}>
             <div style={{ width: '16px', height: '16px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px', left: '2px', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}></div>
          </div>
        </div>
        <div className="nav-item">
          <FaListUl /> Collapsed
        </div>
      </div>
      
      <div style={{ marginTop: 'auto' }}>
        <Link to="/profile" className="nav-item">
          <FaCog /> Settings
        </Link>
        <div className="nav-item">
          <FaQuestionCircle /> Help center
        </div>
        <div className="user-profile" onClick={logout}>
           <div className="avatar"></div>
           <div>
             <div style={{fontWeight: '600', fontSize: '0.9rem'}}>{user?.username || 'User'}</div>
             <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>Đăng xuất</div>
           </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
