import { useState, useEffect, useCallback, createContext, useContext, useRef } from "react";

const AdminAuthContext = createContext();
const useAdminAuth = () => useContext(AdminAuthContext);

// ─── API ──────────────────────────────────────────────────────────────────────
const BASE = (typeof window !== "undefined" && window.__LMS_API_URL)
  || (typeof import.meta !== "undefined" && import.meta?.env?.VITE_API_URL)
  || "http://localhost:8000/api";

function getHeaders(stored) {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${stored?.token ?? ""}`,
  };
}

async function api(path, opts = {}, stored) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { ...getHeaders(stored), ...(opts.headers || {}) },
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}

// ─── Tiny UI ──────────────────────────────────────────────────────────────────
const Spinner = () => (
  <div style={{ display:"flex", justifyContent:"center", padding:"48px 0" }}>
    <div style={{
      width:32, height:32, borderRadius:"50%",
      border:"2.5px solid #e2e8f0", borderTopColor:"#6366f1",
      animation:"lms-spin .65s linear infinite",
    }}/>
  </div>
);

const Badge = ({ color, children, small }) => {
  const m = {
    green:  ["#dcfce7","#166534"], red:    ["#fee2e2","#991b1b"],
    yellow: ["#fef9c3","#854d0e"], blue:   ["#dbeafe","#1e40af"],
    purple: ["#ede9fe","#5b21b6"], gray:   ["#f1f5f9","#475569"],
    orange: ["#ffedd5","#9a3412"], teal:   ["#ccfbf1","#0f766e"],
  };
  const [bg, tx] = m[color] || m.gray;
  return (
    <span style={{
      background:bg, color:tx, padding:small?"1px 8px":"3px 11px",
      borderRadius:20, fontSize:small?11:12, fontWeight:600, whiteSpace:"nowrap",
    }}>{children}</span>
  );
};

const Toast = ({ msg, type, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{
      position:"fixed", bottom:24, right:24, zIndex:9999,
      background:type==="error"?"#ef4444":"#10b981",
      color:"#fff", padding:"11px 20px", borderRadius:10,
      fontWeight:600, fontSize:14, boxShadow:"0 4px 20px rgba(0,0,0,.15)",
      animation:"lms-fadein .2s",
    }}>{msg}</div>
  );
};

const Confirm = ({ msg, onConfirm, onCancel }) => (
  <div style={{
    position:"fixed", inset:0, background:"rgba(15,23,42,.6)",
    display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000,
  }}>
    <div style={{
      background:"#fff", borderRadius:16, padding:"28px 32px",
      width:380, boxShadow:"0 20px 60px rgba(0,0,0,.2)",
    }}>
      <div style={{ fontSize:32, marginBottom:10 }}>⚠️</div>
      <p style={{ color:"#1e293b", fontWeight:500, marginBottom:24, lineHeight:1.5 }}>{msg}</p>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
        <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
        <Btn variant="danger" onClick={onConfirm}>Confirm</Btn>
      </div>
    </div>
  </div>
);

const VideoModal = ({ lesson, onClose }) => {
  if (!lesson) return null;
  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(5,10,25,.82)",
      display:"flex", alignItems:"center", justifyContent:"center",
      zIndex:2000, padding:16,
    }} onClick={onClose}>
      <div style={{
        background:"#0f172a", borderRadius:16, overflow:"hidden",
        width:"100%", maxWidth:820,
        boxShadow:"0 32px 80px rgba(0,0,0,.6)", animation:"lms-fadein .2s",
      }} onClick={e => e.stopPropagation()}>
        <div style={{
          display:"flex", justifyContent:"space-between", alignItems:"center",
          padding:"16px 20px", borderBottom:"1px solid rgba(255,255,255,.08)",
        }}>
          <div>
            <div style={{ color:"#fff", fontWeight:700, fontSize:15 }}>{lesson.title}</div>
            {lesson.duration && (
              <div style={{ color:"#94a3b8", fontSize:12, marginTop:2 }}>{lesson.duration} min</div>
            )}
          </div>
          <button onClick={onClose} style={{
            background:"rgba(255,255,255,.1)", border:"none", color:"#fff",
            width:32, height:32, borderRadius:"50%", cursor:"pointer",
            fontSize:16, display:"flex", alignItems:"center", justifyContent:"center",
          }}>✕</button>
        </div>
        <div style={{ background:"#000" }}>
          {lesson.video_url ? (
            <video key={lesson.id} controls autoPlay
              style={{ width:"100%", maxHeight:460, display:"block" }}
              controlsList="nodownload">
              <source src={lesson.video_url} type="video/mp4"/>
            </video>
          ) : (
            <div style={{
              height:280, display:"flex", alignItems:"center",
              justifyContent:"center", color:"#475569", flexDirection:"column", gap:12,
            }}>
              <span style={{ fontSize:40 }}>🎬</span>
              <span style={{ fontSize:14 }}>No video uploaded for this lesson</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Btn = ({ variant="primary", onClick, disabled, children, size }) => {
  const s = {
    primary: { bg:"#6366f1", color:"#fff", border:"none" },
    danger:  { bg:"#ef4444", color:"#fff", border:"none" },
    success: { bg:"#10b981", color:"#fff", border:"none" },
    ghost:   { bg:"#f8fafc", color:"#475569", border:"1px solid #e2e8f0" },
    warning: { bg:"#f59e0b", color:"#fff", border:"none" },
    teal:    { bg:"#0d9488", color:"#fff", border:"none" },
  }[variant] || { bg:"#6366f1", color:"#fff", border:"none" };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background:s.bg, color:s.color, border:s.border,
      padding:size==="sm"?"5px 11px":"9px 18px",
      borderRadius:8, fontWeight:600, fontSize:size==="sm"?12:13,
      cursor:disabled?"not-allowed":"pointer", opacity:disabled?.65:1,
      whiteSpace:"nowrap", fontFamily:"inherit", transition:"opacity .15s",
    }}>{children}</button>
  );
};

const Input = ({ value, onChange, placeholder, style }) => (
  <input value={value} onChange={onChange} placeholder={placeholder} style={{
    padding:"9px 14px", border:"1px solid #e2e8f0", borderRadius:9,
    fontSize:14, color:"#1e293b", outline:"none", background:"#fff",
    fontFamily:"inherit", ...style,
  }}/>
);

const Pagination = ({ current, last, onChange }) => {
  if (last <= 1) return null;
  return (
    <div style={{ display:"flex", gap:6, marginTop:20, justifyContent:"center", flexWrap:"wrap" }}>
      {Array.from({ length:last }, (_,i) => i+1).map(p => (
        <button key={p} onClick={() => onChange(p)} style={{
          width:34, height:34, borderRadius:7,
          border:"1px solid "+(p===current?"#6366f1":"#e2e8f0"),
          background:p===current?"#6366f1":"#fff",
          color:p===current?"#fff":"#475569",
          fontWeight:600, cursor:"pointer", fontSize:13, fontFamily:"inherit",
        }}>{p}</button>
      ))}
    </div>
  );
};

const TH = ({ children, style }) => (
  <th style={{
    background:"#f8fafc", padding:"11px 15px", textAlign:"left",
    fontSize:11, fontWeight:700, color:"#64748b", textTransform:"uppercase",
    letterSpacing:".06em", borderBottom:"1px solid #f1f5f9",
    whiteSpace:"nowrap", ...style,
  }}>{children}</th>
);

const TD = ({ children, style }) => (
  <td style={{
    padding:"12px 15px", fontSize:14, color:"#1e293b",
    verticalAlign:"middle", borderBottom:"1px solid #f8fafc", ...style,
  }}>{children}</td>
);

const StatCard = ({ icon, label, value, accent, sub }) => (
  <div style={{
    background:"#fff", borderRadius:14, padding:"20px 22px",
    border:"1px solid #f1f5f9", display:"flex", gap:16, alignItems:"center",
  }}>
    <div style={{
      width:50, height:50, borderRadius:13,
      background:accent+"1a", display:"flex", alignItems:"center",
      justifyContent:"center", fontSize:22, flexShrink:0,
    }}>{icon}</div>
    <div>
      <div style={{ color:"#64748b", fontSize:12, marginBottom:2 }}>{label}</div>
      <div style={{ color:"#0f172a", fontSize:24, fontWeight:700 }}>{value}</div>
      {sub && <div style={{ color:"#94a3b8", fontSize:11, marginTop:2 }}>{sub}</div>}
    </div>
  </div>
);

const FilterTab = ({ label, active, onClick, count, color }) => (
  <button onClick={onClick} style={{
    padding:"7px 16px", borderRadius:8, border:"1px solid",
    borderColor:active?(color||"#6366f1"):"#e2e8f0",
    background:active?(color||"#6366f1"):"#fff",
    color:active?"#fff":"#475569",
    fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit",
    display:"flex", alignItems:"center", gap:6, transition:"all .15s",
  }}>
    {label}
    {count !== undefined && (
      <span style={{
        background:active?"rgba(255,255,255,.25)":"#f1f5f9",
        color:active?"#fff":"#64748b",
        padding:"1px 7px", borderRadius:20, fontSize:11, fontWeight:700,
      }}>{count}</span>
    )}
  </button>
);

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const LoginPage = () => {
  const { login } = useAdminAuth();
  const [form, setForm] = useState({ email:"", password:"" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setErr(""); setLoading(true);
    try {
      const d = await api("/login", { method:"POST", body:JSON.stringify(form) });
      if (d.role !== "admin") { setErr("You do not have admin access."); return; }
      login(d);
    } catch(e) {
      setErr(e.message || "Invalid credentials.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight:"100vh",
      background:"linear-gradient(135deg,#0f172a 0%,#1e1b4b 60%,#0f172a 100%)",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontFamily:"'DM Sans',sans-serif",
    }}>
      <div style={{
        width:400, background:"rgba(255,255,255,.06)",
        border:"1px solid rgba(255,255,255,.12)", backdropFilter:"blur(24px)",
        borderRadius:20, padding:"44px 38px", animation:"lms-fadein .35s",
        boxShadow:"0 30px 80px rgba(0,0,0,.35)",
      }}>
        <div style={{
          width:48, height:48, background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
          borderRadius:12, display:"flex", alignItems:"center",
          justifyContent:"center", fontSize:22, marginBottom:22,
        }}>🎓</div>
        <h1 style={{ color:"#fff", fontSize:24, fontWeight:700, marginBottom:4 }}>LMS Admin</h1>
        <p style={{ color:"#94a3b8", fontSize:14, marginBottom:28 }}>Sign in to manage your platform</p>
        {err && (
          <div style={{
            background:"rgba(239,68,68,.15)", border:"1px solid rgba(239,68,68,.3)",
            color:"#fca5a5", padding:"9px 13px", borderRadius:8, fontSize:13, marginBottom:14,
          }}>{err}</div>
        )}
        {[["email","email","admin@lms.com"],["password","password","••••••••"]].map(([k,t,ph]) => (
          <div key={k} style={{ marginBottom:14 }}>
            <label style={{ display:"block", color:"#94a3b8", fontSize:13, marginBottom:5 }}>
              {k.charAt(0).toUpperCase()+k.slice(1)}
            </label>
            <input type={t} placeholder={ph} value={form[k]}
              onChange={e => setForm({...form,[k]:e.target.value})}
              onKeyDown={e => e.key==="Enter" && submit()}
              style={{
                width:"100%", background:"rgba(255,255,255,.08)",
                border:"1px solid rgba(255,255,255,.15)", borderRadius:9,
                padding:"11px 13px", color:"#fff", fontSize:14,
                outline:"none", boxSizing:"border-box", fontFamily:"inherit",
              }}
            />
          </div>
        ))}
        <button onClick={submit} disabled={loading} style={{
          width:"100%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
          color:"#fff", border:"none", padding:13, borderRadius:9,
          fontWeight:700, fontSize:15, cursor:"pointer", marginTop:6,
          opacity:loading?.7:1, fontFamily:"inherit",
        }}>{loading?"Signing in…":"Sign In"}</button>
      </div>
    </div>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const NAV = [
  { id:"dashboard",   icon:"📊", label:"Dashboard" },
  { id:"users",       icon:"👥", label:"Users" },
  { id:"courses",     icon:"📚", label:"Courses" },
  { id:"enrollments", icon:"📝", label:"Enrollments" },
  { id:"orders",      icon:"💳", label:"Orders" },
  { id:"reviews",     icon:"⭐", label:"Reviews" },
  { id:"categories",  icon:"🏷️", label:"Categories" },
  { id:"levels",      icon:"📶", label:"Levels" },
  { id:"languages",   icon:"🌐", label:"Languages" },
];

const Sidebar = ({ active, setActive, collapsed, setCollapsed, pendingReviews }) => {
  const { admin, logout } = useAdminAuth();
  return (
    <aside style={{
      width:collapsed?64:230, minHeight:"100vh",
      background:"#0f172a", display:"flex", flexDirection:"column",
      flexShrink:0, transition:"width .22s ease",
    }}>
      <button onClick={() => setCollapsed(!collapsed)} style={{
        display:"flex", alignItems:"center", gap:10,
        padding:collapsed?"18px 14px":"18px 18px",
        borderBottom:"1px solid rgba(255,255,255,.07)",
        background:"none", border:"none", cursor:"pointer", width:"100%",
      }}>
        <div style={{
          width:34, height:34, background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
          borderRadius:9, display:"flex", alignItems:"center",
          justifyContent:"center", fontSize:17, flexShrink:0,
        }}>🎓</div>
        {!collapsed && <span style={{ color:"#fff", fontWeight:700, fontSize:16, whiteSpace:"nowrap" }}>LMS Admin</span>}
      </button>

      <nav style={{ flex:1, padding:"10px 7px" }}>
        {NAV.map(({ id, icon, label }) => {
          const isActive = active === id;
          return (
            <button key={id} onClick={() => setActive(id)} style={{
              width:"100%", display:"flex", alignItems:"center",
              gap:11, padding:collapsed?"10px 15px":"10px 13px",
              borderRadius:9, border:"none",
              background:isActive?"rgba(99,102,241,.18)":"transparent",
              color:isActive?"#a5b4fc":"#94a3b8",
              fontWeight:isActive?600:400, fontSize:13.5,
              cursor:"pointer", marginBottom:2, textAlign:"left",
              transition:"all .12s",
              borderLeft:isActive?"3px solid #6366f1":"3px solid transparent",
              fontFamily:"inherit", position:"relative",
            }}>
              <span style={{ fontSize:16, flexShrink:0 }}>{icon}</span>
              {!collapsed && <span style={{ whiteSpace:"nowrap", flex:1 }}>{label}</span>}
              {id==="reviews" && pendingReviews>0 && (
                <span style={{
                  background:"#ef4444", color:"#fff", borderRadius:20,
                  fontSize:10, fontWeight:700, padding:"1px 6px",
                  marginLeft:collapsed?0:"auto",
                  position:collapsed?"absolute":"static",
                  top:collapsed?6:"auto", right:collapsed?6:"auto",
                }}>{pendingReviews}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ padding:"12px 8px", borderTop:"1px solid rgba(255,255,255,.07)" }}>
        {!collapsed && (
          <div style={{ color:"#64748b", fontSize:12, marginBottom:8, paddingLeft:6 }}>{admin?.name}</div>
        )}
        <button onClick={logout} style={{
          width:"100%", display:"flex", alignItems:"center", gap:9,
          padding:"8px 13px", borderRadius:8, border:"none",
          background:"rgba(239,68,68,.1)", color:"#f87171",
          fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit",
        }}>
          <span style={{ fontSize:15 }}>🚪</span>
          {!collapsed && "Sign Out"}
        </button>
      </div>
    </aside>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const DashboardPage = () => {
  const { admin } = useAdminAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/admin/stats", {}, admin).then(d => setStats(d.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner/>;
  if (!stats) return <p style={{ color:"#64748b" }}>Could not load stats.</p>;

  return (
    <div>
      {/* Stat cards */}
      <div style={{
        display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",
        gap:14, marginBottom:28,
      }}>
        <StatCard icon="🎓" label="Students"      value={stats.total_students}    accent="#6366f1"/>
        <StatCard icon="🏫" label="Teachers"       value={stats.total_teachers}    accent="#0d9488"/>
        <StatCard icon="📚" label="Courses"        value={stats.total_courses}     accent="#8b5cf6"
          sub={`${stats.active_courses} active`}/>
        <StatCard icon="📝" label="Enrollments"   value={stats.total_enrollments} accent="#10b981"/>
        <StatCard icon="💰" label="Revenue"        value={`$${(stats.total_revenue||0).toLocaleString()}`} accent="#f59e0b"/>
        <StatCard icon="⏳" label="Pending Courses" value={stats.pending_courses}  accent="#ef4444"
          sub="Awaiting approval"/>
        <StatCard icon="💬" label="Pending Reviews" value={stats.pending_reviews}  accent="#f59e0b"
          sub="Awaiting moderation"/>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:18 }}>
        {/* Top Courses */}
        <div style={{ background:"#fff", borderRadius:14, padding:22, border:"1px solid #f1f5f9" }}>
          <h3 style={{ fontWeight:700, color:"#0f172a", marginBottom:14, fontSize:14 }}>
            🏆 Top Courses by Enrollment
          </h3>
          {stats.top_courses?.map((c,i) => (
            <div key={c.id} style={{
              display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"9px 0", borderBottom:"1px solid #f8fafc",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                <span style={{
                  width:22, height:22, background:"#ede9fe", borderRadius:6,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:11, fontWeight:700, color:"#5b21b6",
                }}>{i+1}</span>
                <div>
                  <div style={{ fontSize:13, color:"#1e293b", maxWidth:160,
                    overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis" }}>{c.title}</div>
                  {c.user?.name && <div style={{ fontSize:11, color:"#94a3b8" }}>by {c.user.name}</div>}
                </div>
              </div>
              <Badge color="blue" small>{c.enrollments_count}</Badge>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div style={{ background:"#fff", borderRadius:14, padding:22, border:"1px solid #f1f5f9" }}>
          <h3 style={{ fontWeight:700, color:"#0f172a", marginBottom:14, fontSize:14 }}>
            💳 Recent Orders
          </h3>
          {!stats.recent_orders?.length ? (
            <p style={{ color:"#94a3b8", fontSize:13 }}>No orders yet.</p>
          ) : stats.recent_orders.map(o => (
            <div key={o.id} style={{
              display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"9px 0", borderBottom:"1px solid #f8fafc",
            }}>
              <div>
                <div style={{ fontSize:13, fontWeight:600 }}>{o.user?.name}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>{o.course?.title?.slice(0,30)}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#10b981" }}>${o.amount}</div>
                <Badge color={o.payment_method==="stripe"?"blue":"purple"} small>
                  {o.payment_method}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
        {/* Recent Students */}
        <div style={{ background:"#fff", borderRadius:14, padding:22, border:"1px solid #f1f5f9" }}>
          <h3 style={{ fontWeight:700, color:"#0f172a", marginBottom:14, fontSize:14 }}>
            🎓 Recent Students
          </h3>
          {stats.recent_students?.map(u => (
            <div key={u.id} style={{
              display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"8px 0", borderBottom:"1px solid #f8fafc",
            }}>
              <div>
                <div style={{ fontSize:13, fontWeight:600 }}>{u.name}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>{u.email}</div>
              </div>
              <Badge color={u.status==1?"green":"red"} small>
                {u.status==1?"Active":"Blocked"}
              </Badge>
            </div>
          ))}
        </div>

        {/* Recent Teachers */}
        <div style={{ background:"#fff", borderRadius:14, padding:22, border:"1px solid #f1f5f9" }}>
          <h3 style={{ fontWeight:700, color:"#0f172a", marginBottom:14, fontSize:14 }}>
            🏫 Recent Teachers
          </h3>
          {stats.recent_teachers?.map(u => (
            <div key={u.id} style={{
              display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"8px 0", borderBottom:"1px solid #f8fafc",
            }}>
              <div>
                <div style={{ fontSize:13, fontWeight:600 }}>{u.name}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>{u.email}</div>
              </div>
              <Badge color="teal" small>{u.courses_count} courses</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── USERS (Students + Teachers with role tabs) ───────────────────────────────
const UsersPage = () => {
  const { admin } = useAdminAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState("all");
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [roleModal, setRoleModal] = useState(null); // { id, currentRole }
  const timer = useRef();

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page });
    if (search) params.set("search", search);
    if (roleFilter !== "all") params.set("role", roleFilter);
    api(`/admin/users?${params}`, {}, admin)
      .then(d => setData(d.data)).finally(() => setLoading(false));
  }, [search, page, roleFilter, admin]);

  useEffect(() => { load(); }, [load]);

  const onSearch = e => {
    clearTimeout(timer.current);
    const v = e.target.value;
    timer.current = setTimeout(() => { setSearch(v); setPage(1); }, 350);
  };

  const toggleStatus = async id => {
    try {
      await api(`/admin/users/${id}/toggle-status`, { method:"PATCH" }, admin);
      setToast({ msg:"Status updated", type:"success" }); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const changeRole = async (id, role) => {
    try {
      await api(`/admin/users/${id}/change-role`, {
        method:"PATCH", body:JSON.stringify({ role }),
      }, admin);
      setToast({ msg:`Role changed to ${role}`, type:"success" });
      setRoleModal(null); load();
    } catch { setToast({ msg:"Failed to change role", type:"error" }); }
  };

  const del = async id => {
    try {
      await api(`/admin/users/${id}`, { method:"DELETE" }, admin);
      setToast({ msg:"User deleted", type:"success" }); setConfirm(null); load();
    } catch { setToast({ msg:"Failed to delete", type:"error" }); }
  };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)}/>}
      {confirm && <Confirm
        msg="Delete this user and all their data? This cannot be undone."
        onConfirm={() => del(confirm)} onCancel={() => setConfirm(null)}/>}

      {/* Role change modal */}
      {roleModal && (
        <div style={{
          position:"fixed", inset:0, background:"rgba(15,23,42,.6)",
          display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000,
        }}>
          <div style={{
            background:"#fff", borderRadius:16, padding:"28px 32px",
            width:360, boxShadow:"0 20px 60px rgba(0,0,0,.2)",
          }}>
            <h3 style={{ fontWeight:700, marginBottom:8 }}>Change User Role</h3>
            <p style={{ color:"#64748b", fontSize:14, marginBottom:22 }}>
              Current role: <strong>{roleModal.currentRole}</strong>
            </p>
            <div style={{ display:"flex", gap:10, marginBottom:24 }}>
              <button onClick={() => changeRole(roleModal.id,"student")} style={{
                flex:1, padding:"12px", borderRadius:10,
                border:"2px solid "+(roleModal.currentRole==="student"?"#6366f1":"#e2e8f0"),
                background:roleModal.currentRole==="student"?"#eef2ff":"#fff",
                fontWeight:600, cursor:"pointer", fontFamily:"inherit", fontSize:14,
              }}>🎓 Student</button>
              <button onClick={() => changeRole(roleModal.id,"teacher")} style={{
                flex:1, padding:"12px", borderRadius:10,
                border:"2px solid "+(roleModal.currentRole==="teacher"?"#0d9488":"#e2e8f0"),
                background:roleModal.currentRole==="teacher"?"#ccfbf1":"#fff",
                fontWeight:600, cursor:"pointer", fontFamily:"inherit", fontSize:14,
              }}>🏫 Teacher</button>
            </div>
            <Btn variant="ghost" onClick={() => setRoleModal(null)}>Cancel</Btn>
          </div>
        </div>
      )}

      {/* Role filter tabs + search */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18, flexWrap:"wrap", gap:12 }}>
        <div style={{ display:"flex", gap:8 }}>
          <FilterTab label="All Users" active={roleFilter==="all"} onClick={() => { setRoleFilter("all"); setPage(1); }}
            count={roleFilter==="all"?data?.total:undefined}/>
          <FilterTab label="🎓 Students" active={roleFilter==="student"} color="#6366f1"
            onClick={() => { setRoleFilter("student"); setPage(1); }}/>
          <FilterTab label="🏫 Teachers" active={roleFilter==="teacher"} color="#0d9488"
            onClick={() => { setRoleFilter("teacher"); setPage(1); }}/>
        </div>
        <Input onChange={onSearch} placeholder="Search name or email…" style={{ width:260 }}/>
      </div>

      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #f1f5f9", overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>
            <TH>#</TH><TH>Name</TH><TH>Email</TH>
            <TH>Role</TH><TH>Enrollments</TH><TH>Courses</TH>
            <TH>Status</TH><TH>Joined</TH><TH>Actions</TH>
          </tr></thead>
          <tbody>
            {loading
              ? <tr><td colSpan={9}><Spinner/></td></tr>
              : !data?.data?.length
                ? <tr><td colSpan={9} style={{ textAlign:"center", padding:40, color:"#94a3b8" }}>No users found</td></tr>
                : data.data.map(u => (
                  <tr key={u.id}>
                    <TD style={{ color:"#94a3b8" }}>#{u.id}</TD>
                    <TD><div style={{ fontWeight:600 }}>{u.name}</div></TD>
                    <TD><div style={{ color:"#64748b", fontSize:13 }}>{u.email}</div></TD>
                    <TD>
                      <Badge color={u.role==="teacher"?"teal":"blue"}>
                        {u.role==="teacher"?"🏫 Teacher":"🎓 Student"}
                      </Badge>
                    </TD>
                    <TD><Badge color="blue" small>{u.enrollments_count}</Badge></TD>
                    <TD>
                      {u.role==="teacher"
                        ? <Badge color="teal" small>{u.courses_count}</Badge>
                        : <span style={{ color:"#94a3b8", fontSize:12 }}>—</span>}
                    </TD>
                    <TD><Badge color={u.status==1?"green":"red"}>{u.status==1?"Active":"Blocked"}</Badge></TD>
                    <TD style={{ color:"#94a3b8", fontSize:12 }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </TD>
                    <TD>
                      <div style={{ display:"flex", gap:6 }}>
                        <Btn size="sm" variant={u.status==1?"warning":"success"} onClick={() => toggleStatus(u.id)}>
                          {u.status==1?"Block":"Activate"}
                        </Btn>
                        <Btn size="sm" variant="ghost"
                          onClick={() => setRoleModal({ id:u.id, currentRole:u.role })}>
                          Role
                        </Btn>
                        <Btn size="sm" variant="danger" onClick={() => setConfirm(u.id)}>Del</Btn>
                      </div>
                    </TD>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>
      {data && <Pagination current={data.current_page} last={data.last_page} onChange={setPage}/>}
    </div>
  );
};

// ─── COURSES ──────────────────────────────────────────────────────────────────
const CoursesPage = () => {
  const { admin } = useAdminAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [previewCourse, setPreviewCourse] = useState(null);
  const [videoLesson, setVideoLesson] = useState(null);
  const timer = useRef();

  const load = useCallback(() => {
    setLoading(true);
    api(`/admin/courses?${new URLSearchParams({search,page})}`, {}, admin)
      .then(d => setData(d.data)).finally(() => setLoading(false));
  }, [search, page, admin]);

  useEffect(() => { load(); }, [load]);

  const onSearch = e => {
    clearTimeout(timer.current);
    const v = e.target.value;
    timer.current = setTimeout(() => { setSearch(v); setPage(1); }, 350);
  };

  const openPreview = async id => {
    setPreviewCourse({ id, loading:true });
    try {
      const d = await api(`/admin/courses/${id}`, {}, admin);
      setPreviewCourse(d.data);
    } catch {
      setPreviewCourse(null);
      setToast({ msg:"Failed to load course details", type:"error" });
    }
  };

  const setStatus = async (id, status) => {
    try {
      await api(`/admin/courses/${id}/status`, { method:"PATCH", body:JSON.stringify({status}) }, admin);
      setToast({ msg:"Status updated", type:"success" }); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const toggleFeatured = async id => {
    try {
      await api(`/admin/courses/${id}/toggle-featured`, { method:"PATCH" }, admin);
      setToast({ msg:"Featured toggled", type:"success" }); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const del = async id => {
    try {
      await api(`/admin/courses/${id}`, { method:"DELETE" }, admin);
      setToast({ msg:"Course deleted", type:"success" }); setConfirm(null); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const sLabel = { 0:"Pending", 1:"Active", 2:"Rejected" };
  const sColor = { 0:"yellow", 1:"green", 2:"red" };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)}/>}
      {confirm && <Confirm
        msg="Delete this course? All chapters, lessons, and enrollments will be removed."
        onConfirm={() => del(confirm)} onCancel={() => setConfirm(null)}/>}
      {videoLesson && <VideoModal lesson={videoLesson} onClose={() => setVideoLesson(null)}/>}

      {/* Course preview modal */}
      {previewCourse && (
        <div style={{
          position:"fixed", inset:0, background:"rgba(15,23,42,.65)",
          display:"flex", alignItems:"center", justifyContent:"center",
          zIndex:900, padding:16,
        }} onClick={() => setPreviewCourse(null)}>
          <div style={{
            background:"#fff", borderRadius:18, width:"100%", maxWidth:760,
            maxHeight:"90vh", overflow:"auto", boxShadow:"0 32px 80px rgba(0,0,0,.25)",
            animation:"lms-fadein .2s",
          }} onClick={e => e.stopPropagation()}>
            {previewCourse.loading ? <Spinner/> : (
              <>
                <div style={{
                  padding:"20px 24px", borderBottom:"1px solid #f1f5f9",
                  display:"flex", justifyContent:"space-between", alignItems:"flex-start",
                  position:"sticky", top:0, background:"#fff", zIndex:1,
                }}>
                  <div>
                    <h2 style={{ fontWeight:700, color:"#0f172a", fontSize:18, marginBottom:6 }}>
                      {previewCourse.title}
                    </h2>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                      <Badge color={sColor[previewCourse.status]}>{sLabel[previewCourse.status]}</Badge>
                      {previewCourse.is_featured==="yes" && <Badge color="purple">⭐ Featured</Badge>}
                      <Badge color="blue" small>{previewCourse.enrollments_count} enrolled</Badge>
                      <Badge color="gray" small>⭐ {previewCourse.avg_rating}</Badge>
                    </div>
                  </div>
                  <button onClick={() => setPreviewCourse(null)} style={{
                    background:"#f1f5f9", border:"none", width:32, height:32,
                    borderRadius:"50%", cursor:"pointer", fontSize:16,
                    display:"flex", alignItems:"center", justifyContent:"center",
                  }}>✕</button>
                </div>

                <div style={{ padding:"20px 24px" }}>
                  <div style={{ display:"flex", gap:20, marginBottom:24 }}>
                    {previewCourse.course_small_image && (
                      <img src={previewCourse.course_small_image} alt={previewCourse.title}
                        style={{ width:180, height:115, objectFit:"cover", borderRadius:10, flexShrink:0 }}/>
                    )}
                    <div style={{ flex:1 }}>
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px 20px" }}>
                        {[
                          ["Instructor", previewCourse.user?.name],
                          ["Category",   previewCourse.category?.name],
                          ["Level",      previewCourse.level?.name],
                          ["Language",   previewCourse.language?.name],
                          ["Price",      previewCourse.price?`$${previewCourse.price}`:"Free"],
                          ["Reviews",    previewCourse.reviews_count],
                        ].map(([k,v]) => (
                          <div key={k}>
                            <span style={{ color:"#94a3b8", fontSize:11, display:"block" }}>{k}</span>
                            <span style={{ color:"#1e293b", fontSize:13, fontWeight:600 }}>{v||"—"}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Course structure + video preview */}
                  <div style={{ background:"#f8fafc", borderRadius:12, padding:"16px 18px" }}>
                    <h3 style={{ fontWeight:700, color:"#0f172a", marginBottom:14, fontSize:14 }}>
                      📂 Course Structure & Video Preview
                    </h3>
                    {!previewCourse.chapters?.length ? (
                      <p style={{ color:"#94a3b8", fontSize:13 }}>No chapters added yet.</p>
                    ) : previewCourse.chapters.map((chapter,ci) => (
                      <div key={chapter.id} style={{
                        background:"#fff", borderRadius:10, marginBottom:10,
                        border:"1px solid #f1f5f9", overflow:"hidden",
                      }}>
                        <div style={{
                          padding:"11px 16px", background:"linear-gradient(90deg,#f8fafc,#fff)",
                          borderBottom:chapter.lessons?.length?"1px solid #f1f5f9":"none",
                          display:"flex", alignItems:"center", gap:10,
                        }}>
                          <span style={{
                            width:24, height:24, background:"#ede9fe", borderRadius:6,
                            display:"flex", alignItems:"center", justifyContent:"center",
                            fontSize:11, fontWeight:700, color:"#5b21b6", flexShrink:0,
                          }}>{ci+1}</span>
                          <span style={{ fontWeight:600, color:"#1e293b", fontSize:14, flex:1 }}>
                            {chapter.title}
                          </span>
                          <Badge color="gray" small>{chapter.lessons?.length||0} lessons</Badge>
                        </div>
                        {chapter.lessons?.map((lesson,li) => (
                          <div key={lesson.id} style={{
                            display:"flex", alignItems:"center", gap:12,
                            padding:"9px 16px 9px 20px",
                            borderBottom:li<chapter.lessons.length-1?"1px solid #f8fafc":"none",
                          }}>
                            <div style={{
                              width:28, height:28, borderRadius:8, flexShrink:0,
                              background:lesson.video_url?"#dbeafe":"#f1f5f9",
                              display:"flex", alignItems:"center", justifyContent:"center", fontSize:13,
                            }}>{lesson.video_url?"▶️":"📄"}</div>
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{
                                fontSize:13, color:"#1e293b", fontWeight:500,
                                overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis",
                              }}>{lesson.title}</div>
                              {lesson.duration && (
                                <div style={{ fontSize:11, color:"#94a3b8" }}>{lesson.duration} min</div>
                              )}
                            </div>
                            {lesson.video_url ? (
                              <button onClick={() => setVideoLesson(lesson)} style={{
                                display:"flex", alignItems:"center", gap:5,
                                background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
                                color:"#fff", border:"none", borderRadius:7,
                                padding:"5px 12px", fontSize:12, fontWeight:600,
                                cursor:"pointer", flexShrink:0, fontFamily:"inherit",
                              }}>▶ Preview</button>
                            ) : (
                              <span style={{ fontSize:11, color:"#cbd5e1", padding:"5px 12px", flexShrink:0 }}>
                                No video
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  <div style={{ display:"flex", gap:10, marginTop:20, flexWrap:"wrap" }}>
                    {previewCourse.status!==1 && (
                      <Btn variant="success" onClick={() => { setStatus(previewCourse.id,1); setPreviewCourse(null); }}>
                        ✓ Approve
                      </Btn>
                    )}
                    {previewCourse.status===1 && (
                      <Btn variant="ghost" onClick={() => { setStatus(previewCourse.id,0); setPreviewCourse(null); }}>
                        Unpublish
                      </Btn>
                    )}
                    {previewCourse.status!==2 && (
                      <Btn variant="warning" onClick={() => { setStatus(previewCourse.id,2); setPreviewCourse(null); }}>
                        ✕ Reject
                      </Btn>
                    )}
                    <Btn variant="ghost" onClick={() => { toggleFeatured(previewCourse.id); setPreviewCourse(null); }}>
                      {previewCourse.is_featured==="yes"?"★ Unfeature":"☆ Feature"}
                    </Btn>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:18 }}>
        <div style={{ color:"#64748b", fontSize:14 }}>{data?`${data.total} courses`:""}</div>
        <Input onChange={onSearch} placeholder="Search courses…" style={{ width:260 }}/>
      </div>

      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #f1f5f9", overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>
            <TH>#</TH><TH>Title</TH><TH>Teacher</TH>
            <TH>Price</TH><TH>Enrolled</TH><TH>Status</TH><TH>Featured</TH><TH>Actions</TH>
          </tr></thead>
          <tbody>
            {loading
              ? <tr><td colSpan={8}><Spinner/></td></tr>
              : !data?.data?.length
                ? <tr><td colSpan={8} style={{ textAlign:"center", padding:40, color:"#94a3b8" }}>No courses found</td></tr>
                : data.data.map(c => (
                  <tr key={c.id}>
                    <TD style={{ color:"#94a3b8" }}>#{c.id}</TD>
                    <TD style={{ maxWidth:180 }}>
                      <div style={{
                        fontWeight:600, overflow:"hidden", whiteSpace:"nowrap",
                        textOverflow:"ellipsis", maxWidth:170, cursor:"pointer", color:"#4f46e5",
                      }} onClick={() => openPreview(c.id)} title="Click to preview">{c.title}</div>
                    </TD>
                    <TD><div style={{ fontSize:12, color:"#64748b" }}>{c.user?.name}</div></TD>
                    <TD>{c.price?`$${c.price}`:<Badge color="green" small>Free</Badge>}</TD>
                    <TD><Badge color="blue" small>{c.enrollments_count}</Badge></TD>
                    <TD><Badge color={sColor[c.status]}>{sLabel[c.status]}</Badge></TD>
                    <TD>{c.is_featured==="yes"?<Badge color="purple" small>⭐ Yes</Badge>:<Badge color="gray" small>—</Badge>}</TD>
                    <TD>
                      <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                        <Btn size="sm" variant="ghost" onClick={() => openPreview(c.id)}>👁</Btn>
                        {c.status!==1 && <Btn size="sm" variant="success" onClick={() => setStatus(c.id,1)}>Approve</Btn>}
                        {c.status===1 && <Btn size="sm" variant="ghost" onClick={() => setStatus(c.id,0)}>Unpublish</Btn>}
                        {c.status!==2 && <Btn size="sm" variant="warning" onClick={() => setStatus(c.id,2)}>Reject</Btn>}
                        <Btn size="sm" variant="danger" onClick={() => setConfirm(c.id)}>Del</Btn>
                      </div>
                    </TD>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>
      {data && <Pagination current={data.current_page} last={data.last_page} onChange={setPage}/>}
    </div>
  );
};

// ─── ENROLLMENTS ──────────────────────────────────────────────────────────────
const EnrollmentsPage = () => {
  const { admin } = useAdminAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const timer = useRef();

  const load = useCallback(() => {
    setLoading(true);
    api(`/admin/enrollments?${new URLSearchParams({search,page})}`, {}, admin)
      .then(d => setData(d.data)).finally(() => setLoading(false));
  }, [search, page, admin]);

  useEffect(() => { load(); }, [load]);

  const onSearch = e => {
    clearTimeout(timer.current);
    const v = e.target.value;
    timer.current = setTimeout(() => { setSearch(v); setPage(1); }, 350);
  };

  const del = async id => {
    try {
      await api(`/admin/enrollments/${id}`, { method:"DELETE" }, admin);
      setToast({ msg:"Enrollment removed", type:"success" }); setConfirm(null); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)}/>}
      {confirm && <Confirm msg="Remove this enrollment?" onConfirm={() => del(confirm)} onCancel={() => setConfirm(null)}/>}
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:18 }}>
        <div style={{ color:"#64748b", fontSize:14 }}>{data?`${data.total} enrollments`:""}</div>
        <Input onChange={onSearch} placeholder="Search by user name…" style={{ width:260 }}/>
      </div>
      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #f1f5f9", overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr><TH>#</TH><TH>Student</TH><TH>Course</TH><TH>Price</TH><TH>Date</TH><TH>Action</TH></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6}><Spinner/></td></tr>
            : !data?.data?.length ? <tr><td colSpan={6} style={{ textAlign:"center", padding:40, color:"#94a3b8" }}>No enrollments found</td></tr>
            : data.data.map(e => (
              <tr key={e.id}>
                <TD style={{ color:"#94a3b8" }}>#{e.id}</TD>
                <TD>
                  <div style={{ fontWeight:600 }}>{e.user?.name}</div>
                  <div style={{ fontSize:12, color:"#94a3b8" }}>{e.user?.email}</div>
                </TD>
                <TD style={{ maxWidth:200 }}>
                  <div style={{ overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis", maxWidth:180 }}>{e.course?.title}</div>
                </TD>
                <TD>{e.course?.price?`$${e.course.price}`:<Badge color="green" small>Free</Badge>}</TD>
                <TD style={{ fontSize:12, color:"#64748b" }}>{new Date(e.created_at).toLocaleDateString()}</TD>
                <TD><Btn size="sm" variant="danger" onClick={() => setConfirm(e.id)}>Remove</Btn></TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && <Pagination current={data.current_page} last={data.last_page} onChange={setPage}/>}
    </div>
  );
};

// ─── ORDERS ───────────────────────────────────────────────────────────────────
const OrdersPage = () => {
  const { admin } = useAdminAuth();
  const [data, setData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const timer = useRef();

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page });
    if (search) params.set("search", search);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (methodFilter !== "all") params.set("method", methodFilter);
    api(`/admin/orders?${params}`, {}, admin)
      .then(d => { setData(d.data); setSummary(d.summary); })
      .finally(() => setLoading(false));
  }, [search, page, statusFilter, methodFilter, admin]);

  useEffect(() => { load(); }, [load]);

  const onSearch = e => {
    clearTimeout(timer.current);
    const v = e.target.value;
    timer.current = setTimeout(() => { setSearch(v); setPage(1); }, 350);
  };

  const refund = async id => {
    try {
      await api(`/admin/orders/${id}/refund`, { method:"PATCH" }, admin);
      setToast({ msg:"Order marked as refunded", type:"success" }); setConfirm(null); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const statusColor = { paid:"green", pending:"yellow", failed:"red", refunded:"gray" };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)}/>}
      {confirm && <Confirm
        msg="Mark this order as refunded?"
        onConfirm={() => refund(confirm)} onCancel={() => setConfirm(null)}/>}

      {/* Summary cards */}
      {summary && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))", gap:12, marginBottom:22 }}>
          <StatCard icon="💰" label="Total Revenue" value={`$${summary.revenue?.toLocaleString()}`} accent="#10b981"/>
          <StatCard icon="✅" label="Paid Orders"   value={summary.paid}    accent="#6366f1"/>
          <StatCard icon="⏳" label="Pending"       value={summary.pending} accent="#f59e0b"/>
          <StatCard icon="❌" label="Failed"        value={summary.failed}  accent="#ef4444"/>
        </div>
      )}

      {/* Filters */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18, flexWrap:"wrap", gap:10 }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {[["all","All"],["paid","✅ Paid"],["pending","⏳ Pending"],["failed","❌ Failed"],["refunded","↩ Refunded"]].map(([v,l]) => (
            <FilterTab key={v} label={l} active={statusFilter===v}
              color={v==="paid"?"#10b981":v==="failed"?"#ef4444":v==="pending"?"#f59e0b":"#6366f1"}
              onClick={() => { setStatusFilter(v); setPage(1); }}/>
          ))}
          <select value={methodFilter} onChange={e => { setMethodFilter(e.target.value); setPage(1); }} style={{
            padding:"6px 12px", borderRadius:8, border:"1px solid #e2e8f0",
            fontSize:13, fontFamily:"inherit", cursor:"pointer", background:"#fff",
          }}>
            <option value="all">All Methods</option>
            <option value="stripe">💳 Stripe</option>
            <option value="zip">🛍 Zip</option>
          </select>
        </div>
        <Input onChange={onSearch} placeholder="Search by student…" style={{ width:240 }}/>
      </div>

      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #f1f5f9", overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>
            <TH>#</TH><TH>Student</TH><TH>Course</TH>
            <TH>Amount</TH><TH>Method</TH><TH>Status</TH><TH>Date</TH><TH>Action</TH>
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={8}><Spinner/></td></tr>
            : !data?.data?.length ? (
              <tr><td colSpan={8} style={{ textAlign:"center", padding:40, color:"#94a3b8" }}>
                <div style={{ fontSize:32, marginBottom:8 }}>📭</div>No orders found
              </td></tr>
            ) : data.data.map(o => (
              <tr key={o.id}>
                <TD style={{ color:"#94a3b8" }}>#{o.id}</TD>
                <TD>
                  <div style={{ fontWeight:600 }}>{o.user?.name}</div>
                  <div style={{ fontSize:12, color:"#94a3b8" }}>{o.user?.email}</div>
                </TD>
                <TD style={{ maxWidth:180 }}>
                  <div style={{ overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis", maxWidth:170 }}>
                    {o.course?.title}
                  </div>
                </TD>
                <TD>
                  <div style={{ fontWeight:700, color:"#10b981" }}>${o.amount}</div>
                  <div style={{ fontSize:11, color:"#94a3b8" }}>{o.currency}</div>
                </TD>
                <TD>
                  <Badge color={o.payment_method==="stripe"?"blue":"purple"}>
                    {o.payment_method==="stripe"?"💳 Stripe":"🛍 Zip"}
                  </Badge>
                </TD>
                <TD>
                  <Badge color={statusColor[o.status]||"gray"}>
                    {o.status.charAt(0).toUpperCase()+o.status.slice(1)}
                  </Badge>
                </TD>
                <TD style={{ fontSize:12, color:"#64748b" }}>
                  {new Date(o.created_at).toLocaleDateString()}
                </TD>
                <TD>
                  {o.status==="paid" && (
                    <Btn size="sm" variant="ghost" onClick={() => setConfirm(o.id)}>↩ Refund</Btn>
                  )}
                  {o.status!=="paid" && <span style={{ color:"#cbd5e1", fontSize:12 }}>—</span>}
                </TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && <Pagination current={data.current_page} last={data.last_page} onChange={setPage}/>}
    </div>
  );
};

// ─── REVIEWS ──────────────────────────────────────────────────────────────────
const ReviewsPage = ({ onPendingChange }) => {
  const { admin } = useAdminAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("0");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    api(`/admin/reviews?${new URLSearchParams({ status:filter, page })}`, {}, admin)
      .then(d => {
        setData(d.data);
        if (filter==="0") onPendingChange?.(d.data.total);
      }).finally(() => setLoading(false));
  }, [filter, page, admin]);

  useEffect(() => { load(); }, [load]);

  const approve = async id => {
    try {
      await api(`/admin/reviews/${id}/approve`, { method:"PATCH" }, admin);
      setToast({ msg:"Review approved — now visible on site", type:"success" }); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const reject = async id => {
    try {
      await api(`/admin/reviews/${id}/reject`, { method:"PATCH" }, admin);
      setToast({ msg:"Review rejected", type:"success" }); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const del = async id => {
    try {
      await api(`/admin/reviews/${id}`, { method:"DELETE" }, admin);
      setToast({ msg:"Review deleted", type:"success" }); setConfirm(null); load();
    } catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const stars = n => "⭐".repeat(Math.min(5, Math.max(0, n)));

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)}/>}
      {confirm && <Confirm
        msg="Permanently delete this review?"
        onConfirm={() => del(confirm)} onCancel={() => setConfirm(null)}/>}

      <div style={{
        background:"linear-gradient(135deg,#ede9fe,#dbeafe)", borderRadius:12,
        padding:"14px 20px", marginBottom:20,
        display:"flex", alignItems:"center", gap:12, border:"1px solid #c7d2fe",
      }}>
        <span style={{ fontSize:22 }}>💬</span>
        <div>
          <div style={{ fontWeight:700, color:"#1e1b4b", fontSize:14 }}>Review Moderation</div>
          <div style={{ color:"#4338ca", fontSize:13 }}>
            Only <strong>approved</strong> reviews appear on the public course detail page.
          </div>
        </div>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:18, justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", gap:8 }}>
          {[["0","⏳ Pending","#f59e0b"],["1","✅ Approved","#10b981"],["all","All","#6366f1"]].map(([v,l,c]) => (
            <FilterTab key={v} label={l} active={filter===v} color={c}
              onClick={() => { setFilter(v); setPage(1); }}/>
          ))}
        </div>
        <div style={{ color:"#64748b", fontSize:14 }}>{data?`${data.total} reviews`:""}</div>
      </div>

      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #f1f5f9", overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>
            <TH>#</TH><TH>Student</TH><TH>Course</TH>
            <TH>Rating</TH><TH>Comment</TH><TH>Date</TH><TH>Status</TH><TH>Actions</TH>
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={8}><Spinner/></td></tr>
            : !data?.data?.length ? (
              <tr><td colSpan={8} style={{ textAlign:"center", padding:48, color:"#94a3b8" }}>
                <div style={{ fontSize:32, marginBottom:8 }}>{filter==="0"?"🎉":"📭"}</div>
                {filter==="0"?"No pending reviews — all caught up!":"No reviews found"}
              </td></tr>
            ) : data.data.map(r => (
              <tr key={r.id}>
                <TD style={{ color:"#94a3b8" }}>#{r.id}</TD>
                <TD>
                  <div style={{ fontWeight:600, fontSize:13 }}>{r.user?.name}</div>
                  <div style={{ fontSize:11, color:"#94a3b8" }}>{r.user?.email}</div>
                </TD>
                <TD style={{ maxWidth:160 }}>
                  <div style={{ fontSize:13, overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis", maxWidth:150 }}>
                    {r.course?.title}
                  </div>
                </TD>
                <TD>
                  <div style={{ fontSize:13 }}>{stars(r.rating)}</div>
                  <div style={{ fontSize:11, color:"#94a3b8" }}>{r.rating}/5</div>
                </TD>
                <TD style={{ maxWidth:220 }}>
                  <div style={{
                    fontSize:13, color:"#475569",
                    display:"-webkit-box", WebkitLineClamp:2,
                    WebkitBoxOrient:"vertical", overflow:"hidden", maxWidth:210, lineHeight:1.5,
                  }}>{r.comment}</div>
                </TD>
                <TD style={{ color:"#94a3b8", fontSize:12 }}>{r.created_at}</TD>
                <TD>
                  <Badge color={r.status==1?"green":"yellow"}>
                    {r.status==1?"✅ Approved":"⏳ Pending"}
                  </Badge>
                </TD>
                <TD>
                  <div style={{ display:"flex", gap:6 }}>
                    {r.status==0 && <Btn size="sm" variant="success" onClick={() => approve(r.id)}>Approve</Btn>}
                    {r.status==1 && <Btn size="sm" variant="warning" onClick={() => reject(r.id)}>Reject</Btn>}
                    <Btn size="sm" variant="danger" onClick={() => setConfirm(r.id)}>Delete</Btn>
                  </div>
                </TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && <Pagination current={data.current_page} last={data.last_page} onChange={setPage}/>}
    </div>
  );
};

// ─── CRUD PAGE ────────────────────────────────────────────────────────────────
const CrudPage = ({ title, endpoints }) => {
  const { admin } = useAdminAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [editItem, setEditItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api(endpoints.list, {}, admin).then(d => setItems(d.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const create = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await api(endpoints.create, { method:"POST", body:JSON.stringify({ name:newName }) }, admin);
      setNewName(""); setToast({ msg:`${title.slice(0,-1)} created`, type:"success" }); load();
    } catch(e) { setToast({ msg:e?.errors?.name?.[0]||"Failed", type:"error" }); }
    finally { setSaving(false); }
  };

  const update = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      await api(endpoints.update(editItem.id), { method:"PUT", body:JSON.stringify({ name:editName }) }, admin);
      setEditItem(null); setToast({ msg:"Updated", type:"success" }); load();
    } catch(e) { setToast({ msg:e?.errors?.name?.[0]||"Failed", type:"error" }); }
    finally { setSaving(false); }
  };

  const toggleStatus = async id => {
    try { await api(endpoints.toggle(id), { method:"PATCH" }, admin); load(); }
    catch { setToast({ msg:"Failed", type:"error" }); }
  };

  const destroy = async id => {
    try {
      await api(endpoints.delete(id), { method:"DELETE" }, admin);
      setToast({ msg:"Deleted", type:"success" }); setConfirm(null); load();
    } catch { setToast({ msg:"Failed to delete", type:"error" }); }
  };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)}/>}
      {confirm && <Confirm
        msg={`Delete this ${title.slice(0,-1).toLowerCase()}? This may affect courses using it.`}
        onConfirm={() => destroy(confirm)} onCancel={() => setConfirm(null)}/>}

      {editItem && (
        <div style={{
          position:"fixed", inset:0, background:"rgba(15,23,42,.6)",
          display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000,
        }}>
          <div style={{ background:"#fff", borderRadius:16, padding:"28px 32px", width:380, boxShadow:"0 20px 60px rgba(0,0,0,.2)" }}>
            <h3 style={{ fontWeight:700, marginBottom:16, color:"#0f172a" }}>Edit {title.slice(0,-1)}</h3>
            <Input value={editName} onChange={e => setEditName(e.target.value)}
              placeholder="Name…" style={{ width:"100%", marginBottom:20, boxSizing:"border-box" }}/>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <Btn variant="ghost" onClick={() => setEditItem(null)}>Cancel</Btn>
              <Btn onClick={update} disabled={saving}>{saving?"Saving…":"Save"}</Btn>
            </div>
          </div>
        </div>
      )}

      <div style={{
        background:"#fff", borderRadius:14, padding:"16px 20px",
        border:"1px solid #f1f5f9", marginBottom:18,
        display:"flex", gap:12, alignItems:"center",
      }}>
        <span style={{ fontSize:14, color:"#64748b", whiteSpace:"nowrap" }}>Add new:</span>
        <Input value={newName} onChange={e => setNewName(e.target.value)}
          placeholder={`${title.slice(0,-1)} name…`} style={{ flex:1 }}/>
        <Btn onClick={create} disabled={saving||!newName.trim()}>
          {saving?"Adding…":`+ Add ${title.slice(0,-1)}`}
        </Btn>
      </div>

      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #f1f5f9", overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>
            <TH style={{ width:60 }}>#</TH><TH>Name</TH>
            <TH>Courses</TH><TH>Status</TH><TH>Actions</TH>
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={5}><Spinner/></td></tr>
            : !items.length
              ? <tr><td colSpan={5} style={{ textAlign:"center", padding:40, color:"#94a3b8" }}>No {title.toLowerCase()} yet</td></tr>
              : items.map(item => (
                <tr key={item.id}>
                  <TD style={{ color:"#94a3b8" }}>#{item.id}</TD>
                  <TD><div style={{ fontWeight:600 }}>{item.name}</div></TD>
                  <TD><Badge color="blue" small>{item.courses_count??0}</Badge></TD>
                  <TD><Badge color={item.status==1?"green":"red"}>{item.status==1?"Active":"Hidden"}</Badge></TD>
                  <TD>
                    <div style={{ display:"flex", gap:7 }}>
                      <Btn size="sm" variant="ghost" onClick={() => { setEditItem(item); setEditName(item.name); }}>Edit</Btn>
                      <Btn size="sm" variant={item.status==1?"warning":"success"} onClick={() => toggleStatus(item.id)}>
                        {item.status==1?"Hide":"Show"}
                      </Btn>
                      <Btn size="sm" variant="danger" onClick={() => setConfirm(item.id)}>Delete</Btn>
                    </div>
                  </TD>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── SHELL ────────────────────────────────────────────────────────────────────
const AdminPanel = () => {
  const { admin } = useAdminAuth();
  const [active, setActive] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [pendingReviews, setPendingReviews] = useState(0);

  if (!admin || admin.role !== "admin") return <LoginPage/>;

  const pageTitle = NAV.find(n => n.id === active);

  const renderPage = () => {
    switch(active) {
      case "dashboard":   return <DashboardPage/>;
      case "users":       return <UsersPage/>;
      case "courses":     return <CoursesPage/>;
      case "enrollments": return <EnrollmentsPage/>;
      case "orders":      return <OrdersPage/>;
      case "reviews":     return <ReviewsPage onPendingChange={setPendingReviews}/>;
      case "categories":  return <CrudPage title="Categories" endpoints={{
        list:"/admin/categories", create:"/admin/categories",
        update:id=>`/admin/categories/${id}`, toggle:id=>`/admin/categories/${id}/toggle-status`,
        delete:id=>`/admin/categories/${id}`,
      }}/>;
      case "levels": return <CrudPage title="Levels" endpoints={{
        list:"/admin/levels", create:"/admin/levels",
        update:id=>`/admin/levels/${id}`, toggle:id=>`/admin/levels/${id}/toggle-status`,
        delete:id=>`/admin/levels/${id}`,
      }}/>;
      case "languages": return <CrudPage title="Languages" endpoints={{
        list:"/admin/languages", create:"/admin/languages",
        update:id=>`/admin/languages/${id}`, toggle:id=>`/admin/languages/${id}/toggle-status`,
        delete:id=>`/admin/languages/${id}`,
      }}/>;
      default: return null;
    }
  };

  return (
    <div style={{ display:"flex", minHeight:"100vh", fontFamily:"'DM Sans',sans-serif", background:"#f8fafc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes lms-spin { to { transform:rotate(360deg); } }
        @keyframes lms-fadein { from { opacity:0;transform:translateY(8px); } to { opacity:1;transform:translateY(0); } }
        * { box-sizing:border-box; margin:0; padding:0; }
        input::placeholder { color:#94a3b8 !important; }
        tr:hover td { background:#fafbff !important; }
        button:not(:disabled):hover { opacity:0.87; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-thumb { background:#e2e8f0; border-radius:4px; }
      `}</style>

      <Sidebar
        active={active} setActive={setActive}
        collapsed={collapsed} setCollapsed={setCollapsed}
        pendingReviews={pendingReviews}
      />

      <main style={{ flex:1, padding:"28px 32px", overflow:"auto" }}>
        <div style={{
          display:"flex", justifyContent:"space-between",
          alignItems:"flex-start", marginBottom:26,
        }}>
          <div>
            <div style={{ color:"#94a3b8", fontSize:12, marginBottom:4 }}>
              {new Date().toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
            </div>
            <h1 style={{ fontSize:24, fontWeight:700, color:"#0f172a" }}>
              {pageTitle?.icon} {pageTitle?.label}
            </h1>
          </div>
          <div style={{
            background:"#fff", border:"1px solid #f1f5f9", borderRadius:10,
            padding:"8px 16px", display:"flex", alignItems:"center", gap:10,
          }}>
            <div style={{
              width:32, height:32, borderRadius:"50%",
              background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
              display:"flex", alignItems:"center", justifyContent:"center",
              color:"#fff", fontWeight:700, fontSize:13,
            }}>
              {admin.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight:600, fontSize:13, color:"#1e293b" }}>{admin.name}</div>
              <div style={{ fontSize:11, color:"#94a3b8" }}>Administrator</div>
            </div>
          </div>
        </div>

        <div key={active} style={{ animation:"lms-fadein .2s" }}>
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function AdminApp() {
  const raw = localStorage.getItem("adminInfoLms");
  const [admin, setAdmin] = useState(raw ? JSON.parse(raw) : null);
  const login  = d => { localStorage.setItem("adminInfoLms", JSON.stringify(d)); setAdmin(d); };
  const logout = () => { localStorage.removeItem("adminInfoLms"); setAdmin(null); };
  return (
    <AdminAuthContext.Provider value={{ admin, login, logout }}>
      <AdminPanel/>
    </AdminAuthContext.Provider>
  );
}