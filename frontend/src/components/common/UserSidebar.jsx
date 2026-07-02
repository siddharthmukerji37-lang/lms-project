// import { useContext } from 'react';
// import { Link, useLocation } from 'react-router-dom';
// import { AuthContext } from '../context/Auth';

// function UserSidebar() {
//   const { user, logout } = useContext(AuthContext);
//   const location = useLocation();
//   const active = (path) => location.pathname === path ? 'active' : '';

//   const studentLinks = [
//     { to: '/account/dashboard',   icon: '📊', label: 'Dashboard' },
//     { to: '/account/profile',     icon: '👤', label: 'Profile' },
//     { to: '/account/my-learning', icon: '🎓', label: 'My Learning' },
//     { to: '/account/change-password', icon: '🔒', label: 'Change Password' },
//   ];

//   const teacherLinks = [
//     { to: '/account/dashboard',        icon: '📊', label: 'Dashboard' },
//     { to: '/account/profile',          icon: '👤', label: 'Profile' },
//     { to: '/account/my-courses',       icon: '📚', label: 'My Courses' },
//     { to: '/account/courses/create',   icon: '➕', label: 'Create Course' },
//     { to: '/account/change-password',  icon: '🔒', label: 'Change Password' },
//   ];

//   const links = user?.role === 'teacher' ? teacherLinks : studentLinks;

//   return (
//     <div className="account-sidebar">
//       <div className="card">
//         <div className="account-sidebar__user">
//           <div className="account-sidebar__user-avatar">
//             {user?.name?.charAt(0).toUpperCase()}
//           </div>
//           <div className="account-sidebar__user-name">{user?.name}</div>
//           <div className="account-sidebar__user-role">
//             <span className={`badge badge-${user?.role === 'teacher' ? 'amber' : 'indigo'}`}>
//               {user?.role === 'teacher' ? '🏫 Teacher' : '🎓 Student'}
//             </span>
//           </div>
//         </div>

//         <nav className="account-sidebar__nav">
//           {links.map(link => (
//             <Link key={link.to} to={link.to} className={active(link.to)}>
//               <span>{link.icon}</span> {link.label}
//             </Link>
//           ))}
//           <button
//             onClick={logout}
//             style={{
//               display: 'flex', alignItems: 'center', gap: 10,
//               padding: '10px 12px', borderRadius: 9, width: '100%',
//               fontSize: 14, fontWeight: 500, color: '#e11d48',
//               background: 'none', border: 'none', cursor: 'pointer',
//               fontFamily: 'inherit', marginTop: 4,
//             }}
//           >
//             🚪 Sign Out
//           </button>
//         </nav>
//       </div>
//     </div>
//   );
// }

// export default UserSidebar;


import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/Auth';

function UserSidebar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const active = (path) => location.pathname === path ? 'active' : '';

  const studentLinks = [
    { to: '/account/dashboard',       icon: '📊', label: 'Dashboard' },
    { to: '/account/profile',         icon: '👤', label: 'Profile' },
    { to: '/account/my-learning',     icon: '🎓', label: 'My Learning' },
    { to: '/account/change-password', icon: '🔒', label: 'Change Password' },
  ];

  const teacherLinks = [
    { to: '/account/dashboard',        icon: '📊', label: 'Dashboard' },
    { to: '/account/profile',          icon: '👤', label: 'Profile' },
    { to: '/account/my-courses',       icon: '📚', label: 'My Courses' },
    { to: '/account/courses/create',   icon: '✨', label: 'Create Course' },
    { to: '/account/change-password',  icon: '🔒', label: 'Change Password' },
  ];

  const links = user?.role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <div className="account-sidebar">
      <div className="card">
        <div className="account-sidebar__user">
          <div className="account-sidebar__user-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="account-sidebar__user-name">{user?.name}</div>
          <div className="account-sidebar__user-role">
            <span className={`badge badge-${user?.role === 'teacher' ? 'amber' : 'indigo'}`}>
              {user?.role === 'teacher' ? '🏫 Teacher' : '🎓 Student'}
            </span>
          </div>
        </div>

        <nav className="account-sidebar__nav">
          {links.map(link => (
            <Link key={link.to} to={link.to} className={active(link.to)}>
              <span>{link.icon}</span> {link.label}
            </Link>
          ))}
          <button onClick={logout} className="logout-btn">
            🚪 Sign Out
          </button>
        </nav>
      </div>
    </div>
  );
}

export default UserSidebar;

