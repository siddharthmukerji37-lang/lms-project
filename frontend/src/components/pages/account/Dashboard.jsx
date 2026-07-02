// import { useContext, useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import Layout from '../../common/Layout';
// import UserSidebar from '../../common/UserSidebar';
// import { apiUrl } from '../../common/Config';
// import { AuthContext } from '../../context/Auth';

// const Dashboard = () => {
//   const { user } = useContext(AuthContext);
//   const [courses, setCourses] = useState([]);
//   const [enrollments, setEnrollments] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const token = user?.token;

//   const headers = {
//     'Content-Type': 'application/json',
//     Accept: 'application/json',
//     Authorization: `Bearer ${token}`,
//   };

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         if (user?.role === 'teacher') {
//           const res = await fetch(`${apiUrl}/my-courses`, { headers });
//           const data = await res.json();
//           if (data.status === 200) setCourses(data.courses);
//         } else {
//           const res = await fetch(`${apiUrl}/enrollments`, { headers });
//           const data = await res.json();
//           if (data.status === 200) setEnrollments(data.data);
//         }
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, []);

//   const activeCourses   = courses.filter(c => c.status == 1);
//   const totalSales      = courses.reduce((s, c) => s + (c.enrollments_count || 0), 0);
//   const totalRevenue    = courses.reduce((s, c) => s + ((c.price || 0) * (c.enrollments_count || 0)), 0);

//   return (
//     <Layout>
//       <div className="account-layout">
//         <div className="container">
//           <div className="account-layout__grid">
//             <UserSidebar />
//             <div>
//               <div style={{ marginBottom: 28 }}>
//                 <h2 style={{ fontSize: '1.6rem', marginBottom: 4 }}>
//                   Welcome back, {user?.name?.split(' ')[0]}! 👋
//                 </h2>
//                 <p style={{ color: '#6b7280', margin: 0 }}>
//                   {user?.role === 'teacher'
//                     ? "Here's an overview of your teaching activity."
//                     : "Continue where you left off."}
//                 </p>
//               </div>

//               {loading ? (
//                 <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>Loading…</div>
//               ) : user?.role === 'teacher' ? (
//                 <TeacherDashboard
//                   courses={courses} activeCourses={activeCourses}
//                   totalSales={totalSales} totalRevenue={totalRevenue}
//                 />
//               ) : (
//                 <StudentDashboard enrollments={enrollments} />
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// };

// // ── Teacher dashboard ─────────────────────────────────────────────────────
// const TeacherDashboard = ({ courses, activeCourses, totalSales, totalRevenue }) => (
//   <div>
//     <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 16, marginBottom: 32 }}>
//       <StatCard icon="💰" label="Total Sales" value={totalSales} bg="#eef2ff" />
//       <StatCard icon="📚" label="Active Courses" value={activeCourses.length} bg="#d1fae5" />
//       <StatCard icon="📝" label="Total Courses" value={courses.length} bg="#fef3c7" />
//       <StatCard icon="💵" label="Est. Revenue" value={`$${totalRevenue.toLocaleString()}`} bg="#fee2e2" />
//     </div>

//     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
//       <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Recent Courses</h3>
//       <Link to="/account/my-courses" className="btn btn-ghost btn-sm">View All</Link>
//     </div>

//     {courses.length === 0 ? (
//       <div style={{ textAlign: 'center', padding: 40, background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb' }}>
//         <div style={{ fontSize: 40, marginBottom: 12 }}>📚</div>
//         <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No courses yet</h3>
//         <p style={{ color: '#6b7280', marginBottom: 20 }}>Create your first course and start teaching!</p>
//         <Link to="/account/courses/create" className="btn btn-primary">+ Create Course</Link>
//       </div>
//     ) : (
//       <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
//         {courses.slice(0, 5).map(c => (
//           <div key={c.id} style={{
//             background: '#fff', borderRadius: 12, padding: '14px 18px',
//             border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
//           }}>
//             <div>
//               <div style={{ fontWeight: 600, marginBottom: 4 }}>{c.title}</div>
//               <div style={{ fontSize: 13, color: '#6b7280', display: 'flex', gap: 14 }}>
//                 <span>👥 {c.enrollments_count} students</span>
//                 <span>💰 ${c.price || 'Free'}</span>
//                 <span>⭐ {c.rating || '0.0'}</span>
//               </div>
//             </div>
//             <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
//               <span className={`badge badge-${c.status == 1 ? 'green' : 'amber'}`}>
//                 {c.status == 1 ? 'Active' : 'Pending'}
//               </span>
//               <Link to={`/account/courses/edit/${c.id}`} className="btn btn-ghost btn-sm">Edit</Link>
//             </div>
//           </div>
//         ))}
//       </div>
//     )}
//   </div>
// );

// // ── Student dashboard ─────────────────────────────────────────────────────
// const StudentDashboard = ({ enrollments }) => {
//   const completed = enrollments.filter(e => e.progress >= 100);
//   const inProgress = enrollments.filter(e => e.progress > 0 && e.progress < 100);

//   return (
//     <div>
//       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 16, marginBottom: 32 }}>
//         <StatCard icon="🎓" label="Enrolled"    value={enrollments.length} bg="#eef2ff" />
//         <StatCard icon="✅" label="Completed"   value={completed.length}   bg="#d1fae5" />
//         <StatCard icon="📖" label="In Progress" value={inProgress.length}  bg="#fef3c7" />
//       </div>

//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
//         <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Continue Learning</h3>
//         <Link to="/account/my-learning" className="btn btn-ghost btn-sm">View All</Link>
//       </div>

//       {enrollments.length === 0 ? (
//         <div style={{ textAlign: 'center', padding: 40, background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb' }}>
//           <div style={{ fontSize: 40, marginBottom: 12 }}>🎓</div>
//           <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No courses yet</h3>
//           <p style={{ color: '#6b7280', marginBottom: 20 }}>Browse courses and start learning today!</p>
//           <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
//         </div>
//       ) : (
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
//           {enrollments.slice(0, 5).map(e => (
//             <div key={e.id} style={{
//               background: '#fff', borderRadius: 12, padding: '14px 18px',
//               border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
//             }}>
//               <div style={{ flex: 1 }}>
//                 <div style={{ fontWeight: 600, marginBottom: 4 }}>{e.course?.title}</div>
//                 <div style={{ fontSize: 13, color: '#6b7280' }}>by {e.course?.user?.name}</div>
//                 <div style={{ marginTop: 8, background: '#f3f4f6', borderRadius: 8, height: 6, overflow: 'hidden' }}>
//                   <div style={{
//                     height: '100%', borderRadius: 8,
//                     background: 'linear-gradient(90deg,#4f46e5,#0d9488)',
//                     width: `${e.progress || 0}%`, transition: 'width .5s',
//                   }} />
//                 </div>
//                 <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>{e.progress || 0}% complete</div>
//               </div>
//               <Link to={`/account/watch-course/${e.course?.id}`} className="btn btn-primary btn-sm" style={{ marginLeft: 16 }}>
//                 Continue
//               </Link>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// const StatCard = ({ icon, label, value, bg }) => (
//   <div style={{ background: bg || '#fff', borderRadius: 14, padding: '18px 20px', border: '1px solid #e5e7eb' }}>
//     <div style={{ fontSize: 26, marginBottom: 8 }}>{icon}</div>
//     <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 2 }}>{label}</div>
//     <div style={{ fontSize: 24, fontWeight: 800 }}>{value}</div>
//   </div>
// );

// export default Dashboard;




import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../common/Layout';
import UserSidebar from '../../common/UserSidebar';
import { apiUrl } from '../../common/Config';
import { AuthContext } from '../../context/Auth';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = user?.token;
  const headers = {
    'Content-Type': 'application/json', Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.role === 'teacher') {
          const res = await fetch(`${apiUrl}/my-courses`, { headers });
          const data = await res.json();
          if (data.status === 200) setCourses(data.courses);
        } else {
          const res = await fetch(`${apiUrl}/enrollments`, { headers });
          const data = await res.json();
          if (data.status === 200) setEnrollments(data.data);
        }
      } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const activeCourses = courses.filter(c => c.status == 1);
  const totalSales    = courses.reduce((s, c) => s + (c.enrollments_count || 0), 0);
  const totalRevenue  = courses.reduce((s, c) => s + ((c.price || 0) * (c.enrollments_count || 0)), 0);

  return (
    <Layout>
      <div className="account-layout">
        <div className="container">
          <div className="account-layout__grid">
            <UserSidebar />
            <div>
              {/* Welcome banner */}
              <div style={{
                background: 'linear-gradient(135deg,#6c47ff,#a855f7)',
                borderRadius: 20, padding: '28px 32px', marginBottom: 28, color: '#fff',
                position: 'relative', overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute', right: -20, top: -20,
                  width: 180, height: 180, borderRadius: '50%',
                  background: 'rgba(255,255,255,.07)',
                }} />
                <div style={{ position: 'relative' }}>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: 6, color: '#fff', letterSpacing: '-.02em' }}>
                    Welcome back, {user?.name?.split(' ')[0]}! 👋
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,.75)', margin: 0, fontSize: 14 }}>
                    {user?.role === 'teacher'
                      ? "Here's an overview of your teaching activity."
                      : "Continue where you left off."}
                  </p>
                </div>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: 72, color: '#94a3b8' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
                  Loading your data…
                </div>
              ) : user?.role === 'teacher' ? (
                <TeacherDashboard
                  courses={courses} activeCourses={activeCourses}
                  totalSales={totalSales} totalRevenue={totalRevenue}
                />
              ) : (
                <StudentDashboard enrollments={enrollments} />
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

const TeacherDashboard = ({ courses, activeCourses, totalSales, totalRevenue }) => (
  <div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 32 }}>
      <StatCard icon="💰" label="Total Sales" value={totalSales} bg="#f0edff" iconBg="#e0d9ff" />
      <StatCard icon="📚" label="Active Courses" value={activeCourses.length} bg="#d1fae5" iconBg="#a7f3d0" />
      <StatCard icon="📝" label="Total Courses" value={courses.length} bg="#fef3c7" iconBg="#fde68a" />
      <StatCard icon="💵" label="Est. Revenue" value={`$${totalRevenue.toLocaleString()}`} bg="#fff1f2" iconBg="#fecdd3" />
    </div>

    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
      <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, letterSpacing: '-.01em' }}>Recent Courses</h3>
      <Link to="/account/my-courses" className="btn btn-ghost btn-sm">View All →</Link>
    </div>

    {courses.length === 0 ? (
      <div className="empty-state">
        <div className="empty-state__icon">📚</div>
        <h3>No courses yet</h3>
        <p>Create your first course and start teaching students worldwide!</p>
        <Link to="/account/courses/create" className="btn btn-primary">+ Create Course</Link>
      </div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {courses.slice(0, 5).map(c => (
          <div key={c.id} style={{
            background: '#fff', borderRadius: 16, padding: '16px 20px',
            border: '1px solid #e2e8f0',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            transition: 'box-shadow .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 24px rgba(15,23,42,.08)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
          >
            <div>
              <div style={{ fontWeight: 700, marginBottom: 5, fontSize: 15 }}>{c.title}</div>
              <div style={{ fontSize: 13, color: '#64748b', display: 'flex', gap: 16 }}>
                <span>👥 {c.enrollments_count || 0} students</span>
                <span>💰 {c.price ? `$${c.price}` : 'Free'}</span>
                <span>⭐ {c.rating || '—'}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`badge badge-${c.status == 1 ? 'green' : 'amber'}`}>
                {c.status == 1 ? '● Active' : '○ Pending'}
              </span>
              <Link to={`/account/courses/edit/${c.id}`} className="btn btn-ghost btn-sm">Edit</Link>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const StudentDashboard = ({ enrollments }) => {
  const completed  = enrollments.filter(e => e.progress >= 100);
  const inProgress = enrollments.filter(e => e.progress > 0 && e.progress < 100);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard icon="🎓" label="Enrolled"    value={enrollments.length} bg="#f0edff" iconBg="#e0d9ff" />
        <StatCard icon="✅" label="Completed"   value={completed.length}   bg="#d1fae5" iconBg="#a7f3d0" />
        <StatCard icon="📖" label="In Progress" value={inProgress.length}  bg="#fef3c7" iconBg="#fde68a" />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Continue Learning</h3>
        <Link to="/account/my-learning" className="btn btn-ghost btn-sm">View All →</Link>
      </div>

      {enrollments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">🎓</div>
          <h3>No courses yet</h3>
          <p>Browse our catalog and start your learning journey today!</p>
          <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {enrollments.slice(0, 5).map(e => (
            <div key={e.id} style={{
              background: '#fff', borderRadius: 16, padding: '16px 20px',
              border: '1px solid #e2e8f0',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, marginBottom: 3, fontSize: 15 }}>{e.course?.title}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>by {e.course?.user?.name}</div>
                <div style={{ background: '#f1f5f9', borderRadius: 8, height: 7, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 8,
                    background: 'linear-gradient(90deg,#6c47ff,#a855f7)',
                    width: `${e.progress || 0}%`, transition: 'width .5s',
                  }} />
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 5 }}>{e.progress || 0}% complete</div>
              </div>
              <Link to={`/account/watch-course/${e.course?.id}`} className="btn btn-primary btn-sm">
                Continue →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, bg, iconBg }) => (
  <div className="stat-card">
    <div className="stat-card__icon" style={{ background: iconBg || bg }}>
      {icon}
    </div>
    <div>
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value">{value}</div>
    </div>
  </div>
);

export default Dashboard;
