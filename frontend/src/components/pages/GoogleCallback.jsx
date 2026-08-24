import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/Auth';

function GoogleCallback() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const id = params.get('id');
    const name = params.get('name');
    const email = params.get('email');
    const role = params.get('role');

    // Only treat missing params as failure while we're still on this page —
    // a re-run after navigating away must do nothing.
    if (!token || !id) {
      if (window.location.pathname === '/account/google/callback') {
        navigate('/account/login?google=error', { replace: true });
      }
      return;
    }

    const userInfo = { id, name, email, token, role };
    login(userInfo);

    navigate(role === 'admin' ? '/admin' : '/account/dashboard', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-right" style={{ margin: '0 auto' }}>
          <div className="login-form">
            <h2>Signing you in…</h2>
            <p className="subtitle">Completing Google sign-in, please wait.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GoogleCallback;
