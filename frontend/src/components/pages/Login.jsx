// import { useContext, useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { useForm } from 'react-hook-form';
// import toast from 'react-hot-toast';
// import { AuthContext } from '../context/Auth';
// import { apiUrl } from '../common/Config';

// function Login() {
//   const navigate = useNavigate();
//   const { login } = useContext(AuthContext);
//   const { handleSubmit, register, formState: { errors }, setError } = useForm();
//   const [loading, setLoading] = useState(false);

//   const onSubmit = async (data) => {
//     setLoading(true);
//     try {
//       const res = await fetch(`${apiUrl}/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
//         body: JSON.stringify(data),
//       });
//       const result = await res.json();

//       if (result.status === 200) {
//         const userInfo = {
//           id: result.id, name: result.name,
//           email: result.email, token: result.token, role: result.role,
//         };
//         localStorage.setItem('userInfoLms', JSON.stringify(userInfo));
//         login(userInfo);
//         toast.success(`Welcome back, ${result.name}!`);

//         if (result.role === 'admin') navigate('/admin');
//         else navigate('/account/dashboard');
//       } else {
//         toast.error(result.message || 'Login failed.');
//       }
//     } catch {
//       toast.error('Network error. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-page">
//       <div className="auth-page__card">
//         <Link to="/" className="auth-page__logo">🎓 SmartLearn</Link>
//         <h1 className="auth-page__title">Welcome back</h1>
//         <p className="auth-page__sub">Sign in to continue learning</p>

//         <form onSubmit={handleSubmit(onSubmit)}>
//           <div className="form-group">
//             <label className="form-label">Email address</label>
//             <input
//               {...register('email', {
//                 required: 'Email is required',
//                 pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' },
//               })}
//               type="email" placeholder="you@example.com"
//               className={`form-control ${errors.email ? 'is-invalid' : ''}`}
//             />
//             {errors.email && <p className="invalid-feedback">{errors.email.message}</p>}
//           </div>

//           <div className="form-group">
//             <label className="form-label">Password</label>
//             <input
//               {...register('password', { required: 'Password is required' })}
//               type="password" placeholder="••••••••"
//               className={`form-control ${errors.password ? 'is-invalid' : ''}`}
//             />
//             {errors.password && <p className="invalid-feedback">{errors.password.message}</p>}
//           </div>

//           <button className="btn btn-primary btn-w100 btn-lg" type="submit" disabled={loading}>
//             {loading ? 'Signing in…' : 'Sign In'}
//           </button>
//         </form>

//         <div className="auth-page__footer">
//           Don't have an account?{' '}
//           <Link to="/account/register" style={{ fontWeight: 600, color: '#4f46e5' }}>Create one</Link>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Login;


import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/Auth';
import { apiUrl } from '../common/Config';
import PasswordInput from '../common/PasswordInput';
import '../../assets/Login.scss';

function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const {
    handleSubmit,
    register,
    formState: { errors }
  } = useForm();

  const [loading, setLoading] = useState(false);

  // Surface errors coming back from the Google OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('google') === 'error') {
      toast.error('Google sign-in failed. Please try again.');
    } else if (params.get('google') === 'suspended') {
      toast.error('Your account has been suspended. Please contact support.');
    }
  }, []);

  const handleGoogleLogin = () => {
    window.location.href = `${apiUrl}/auth/google/redirect`;
  };

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const res = await fetch(`${apiUrl}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (result.status === 200) {
        const userInfo = {
          id: result.id,
          name: result.name,
          email: result.email,
          token: result.token,
          role: result.role
        };

        localStorage.setItem(
          'userInfoLms',
          JSON.stringify(userInfo)
        );

        login(userInfo);

        toast.success(`Welcome back, ${result.name}!`);

        navigate(
          result.role === 'admin'
            ? '/admin'
            : '/account/dashboard'
        );
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Left Side */}
        <div className="login-left">
          <div>
            <div className="brand">
              🎓 <span>SmartLearn</span>
            </div>

            <h1>
              Grow your skills,
              <br />
              build your future
            </h1>

            <p>
              Join over 50,000 learners and educators.
              Learn at your own pace, earn certificates,
              and grow your career.
            </p>

            <ul className="feature-list">
              <li>600+ expert-led courses</li>
              <li>Certificates on completion</li>
              <li>Stripe, Zip & PayPal payments</li>
              <li>Student & Teacher accounts</li>
            </ul>
          </div>

          <div className="copyright">
            © 2026 SmartLearn
          </div>
        </div>

        {/* Right Side */}
        <div className="login-right">
          <div className="login-form">

            <div className="logo-mobile">
              🎓 SmartLearn
            </div>

            <h2>Welcome back</h2>

            <p className="subtitle">
              Sign in to continue your learning journey
            </p>

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="john@example.com"
                  {...register('email', {
                    required: 'Email is required'
                  })}
                />

                {errors.email && (
                  <small className="error-text">{errors.email.message}</small>
                )}
              </div>

              <div className="form-group">
                <label>Password</label>

                <PasswordInput
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required'
                  })}
                />

                {errors.password && (
                  <small className="error-text">{errors.password.message}</small>
                )}
              </div>

              <div className="forgot-link">
                <Link to="/forgot-password">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="login-btn"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>

              <div className="divider">
                <span>or continue with</span>
              </div>

              <button
                type="button"
                className="google-btn"
                onClick={handleGoogleLogin}
              >
                Sign in with Google
              </button>

              <div className="register-link">
                Don't have an account?{' '}
                <Link to="/account/register">
                  Create one free
                </Link>
              </div>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;