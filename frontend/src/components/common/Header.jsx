// import { useContext, useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { AuthContext } from '../context/Auth';

// function Header() {
//   const { user, logout } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const [menuOpen, setMenuOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate('/');
//     setMenuOpen(false);
//   };

//   const initials = user?.name?.charAt(0).toUpperCase() || '?';

//   return (
//     <header className="lms-header">
//       <div className="container">
//         <div className="lms-header__inner">
//           {/* Brand */}
//           <Link to="/" className="lms-header__brand">
//             🎓 <span>Smart<strong style={{ color: '#4f46e5' }}>Learn</strong></span>
//           </Link>

//           {/* Nav */}
//           <nav className="lms-header__nav">
//             <Link to="/courses">Browse Courses</Link>
//             {user?.role === 'teacher' && (
//               <Link to="/account/my-courses">My Courses</Link>
//             )}
//             {user?.role === 'student' && (
//               <Link to="/account/my-learning">My Learning</Link>
//             )}
//           </nav>

//           {/* Actions */}
//           <div className="lms-header__actions">
//             {!user ? (
//               <>
//                 <Link to="/account/login" className="btn btn-ghost btn-sm">Sign In</Link>
//                 <Link to="/account/register" className="btn btn-primary btn-sm">Get Started</Link>
//               </>
//             ) : (
//               <div style={{ position: 'relative' }}>
//                 <button
//                   onClick={() => setMenuOpen(!menuOpen)}
//                   style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
//                 >
//                   <div className="lms-header__avatar">{initials}</div>
//                   <span className={`lms-header__role-badge ${user.role}`}>
//                     {user.role}
//                   </span>
//                 </button>

//                 {menuOpen && (
//                   <div style={{
//                     position: 'absolute', right: 0, top: 46, background: '#fff',
//                     border: '1px solid #e5e7eb', borderRadius: 12, minWidth: 200,
//                     boxShadow: '0 8px 30px rgba(0,0,0,.12)', zIndex: 200,
//                     overflow: 'hidden',
//                   }}>
//                     <div style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6' }}>
//                       <div style={{ fontWeight: 700, fontSize: 14 }}>{user.name}</div>
//                       <div style={{ fontSize: 12, color: '#9ca3af' }}>{user.email || user.role}</div>
//                     </div>
//                     {[
//                       { to: '/account/dashboard', label: '📊 Dashboard' },
//                       { to: '/account/profile',   label: '👤 Profile' },
//                       ...(user.role === 'teacher' ? [
//                         { to: '/account/my-courses',           label: '📚 My Courses' },
//                         { to: '/account/courses/create',       label: '➕ Create Course' },
//                       ] : []),
//                       ...(user.role === 'student' ? [
//                         { to: '/account/my-learning', label: '🎓 My Learning' },
//                       ] : []),
//                       { to: '/account/change-password', label: '🔒 Change Password' },
//                     ].map(item => (
//                       <Link key={item.to} to={item.to}
//                         onClick={() => setMenuOpen(false)}
//                         style={{ display: 'block', padding: '10px 16px', fontSize: 14, color: '#374151' }}
//                         onMouseEnter={e => e.target.style.background = '#f9fafb'}
//                         onMouseLeave={e => e.target.style.background = 'transparent'}
//                       >{item.label}</Link>
//                     ))}
//                     <div style={{ borderTop: '1px solid #f3f4f6' }}>
//                       <button onClick={handleLogout} style={{
//                         width: '100%', padding: '10px 16px', textAlign: 'left',
//                         fontSize: 14, color: '#e11d48', background: 'none', border: 'none',
//                         cursor: 'pointer', fontFamily: 'inherit',
//                       }}>🚪 Sign Out</button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </header>
//   );
// }

// export default Header;


import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/Auth';

function Header() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const initials = user?.name?.charAt(0).toUpperCase() || '?';

  return (
    <header className="lms-header">
      <div className="container">
        <div className="lms-header__inner">
          {/* Brand */}
          <Link to="/" className="lms-header__brand">
            <span className="brand-icon">🎓</span>
            <span>Smart<em>Learn</em></span>
          </Link>

          {/* Nav */}
          <nav className="lms-header__nav">
            <Link to="/courses">Browse Courses</Link>
            {user?.role === 'teacher' && <Link to="/account/my-courses">My Courses</Link>}
            {user?.role === 'student' && <Link to="/account/my-learning">My Learning</Link>}
          </nav>

          {/* Actions */}
          <div className="lms-header__actions">
            {!user ? (
              <>
                <Link to="/account/login" className="btn btn-ghost btn-sm">Sign In</Link>
                <Link to="/account/register" className="btn btn-primary btn-sm">Get Started</Link>
              </>
            ) : (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 9 }}
                >
                  <div className="lms-header__avatar">{initials}</div>
                  <span className={`lms-header__role-badge ${user.role}`}>{user.role}</span>
                </button>

                {menuOpen && (
                  <>
                    <div
                      onClick={() => setMenuOpen(false)}
                      style={{ position: 'fixed', inset: 0, zIndex: 199 }}
                    />
                    <div style={{
                      position: 'absolute', right: 0, top: 50,
                      background: '#fff', border: '1px solid #e2e8f0',
                      borderRadius: 16, minWidth: 220,
                      boxShadow: '0 20px 60px rgba(15,23,42,.18)', zIndex: 300, overflow: 'hidden',
                    }}>
                      <div style={{
                        padding: '16px 18px', borderBottom: '1px solid #f1f5f9',
                        background: 'linear-gradient(135deg,#f0edff,#fff)',
                      }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{user.name}</div>
                        <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{user.email || user.role}</div>
                      </div>
                      {[
                        { to: '/account/dashboard', icon: '📊', label: 'Dashboard' },
                        { to: '/account/profile',   icon: '👤', label: 'Profile' },
                        ...(user.role === 'teacher' ? [
                          { to: '/account/my-courses',     icon: '📚', label: 'My Courses' },
                          { to: '/account/courses/create', icon: '✨', label: 'Create Course' },
                        ] : []),
                        ...(user.role === 'student' ? [
                          { to: '/account/my-learning', icon: '🎓', label: 'My Learning' },
                        ] : []),
                        { to: '/account/change-password', icon: '🔒', label: 'Change Password' },
                      ].map(item => (
                        <Link
                          key={item.to} to={item.to}
                          onClick={() => setMenuOpen(false)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 11,
                            padding: '11px 18px', fontSize: 14, color: '#334155',
                            transition: 'background .12s',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <span>{item.icon}</span> {item.label}
                        </Link>
                      ))}
                      <div style={{ borderTop: '1px solid #f1f5f9' }}>
                        <button
                          onClick={handleLogout}
                          style={{
                            width: '100%', padding: '11px 18px', textAlign: 'left',
                            fontSize: 14, color: '#f43f5e', background: 'none', border: 'none',
                            cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 11,
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = '#fff1f2'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          🚪 Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
