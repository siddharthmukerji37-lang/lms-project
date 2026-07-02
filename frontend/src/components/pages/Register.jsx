// import { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { useForm } from 'react-hook-form';
// import toast from 'react-hot-toast';
// import { apiUrl } from '../common/Config';

// function Register() {
//   const navigate = useNavigate();
//   const [role, setRole] = useState('student');
//   const [loading, setLoading] = useState(false);
//   const { handleSubmit, register, formState: { errors }, setError } = useForm();

//   const onSubmit = async (data) => {
//     setLoading(true);
//     try {
//       const res = await fetch(`${apiUrl}/register`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
//         body: JSON.stringify({ ...data, role }),
//       });
//       const result = await res.json();

//       if (result.status === 200) {
//         toast.success('Account created! Please sign in.');
//         navigate('/account/login');
//       } else {
//         if (result.error && typeof result.error === 'object') {
//           Object.keys(result.error).forEach(field => {
//             setError(field, { message: result.error[field][0] });
//           });
//         } else {
//           toast.error(result.message || 'Registration failed.');
//         }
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
//         <h1 className="auth-page__title">Create account</h1>
//         <p className="auth-page__sub">Join thousands of learners and teachers</p>

//         {/* Role picker */}
//         <div className="auth-page__role-tabs">
//           <button
//             type="button"
//             className={role === 'student' ? 'active' : ''}
//             onClick={() => setRole('student')}
//           >
//             🎓 I'm a Student
//           </button>
//           <button
//             type="button"
//             className={role === 'teacher' ? 'active' : ''}
//             onClick={() => setRole('teacher')}
//           >
//             🏫 I'm a Teacher
//           </button>
//         </div>

//         {/* Role description */}
//         <div style={{
//           background: role === 'teacher' ? '#fef3c7' : '#eef2ff',
//           borderRadius: 10, padding: '10px 14px', marginBottom: 20,
//           fontSize: 13, color: role === 'teacher' ? '#92400e' : '#3730a3',
//           fontWeight: 500,
//         }}>
//           {role === 'student'
//             ? '📖 Students can browse, purchase, and watch courses.'
//             : '📝 Teachers can create and publish courses for students.'}
//         </div>

//         <form onSubmit={handleSubmit(onSubmit)}>
//           <div className="form-group">
//             <label className="form-label">Full Name</label>
//             <input
//               {...register('name', { required: 'Name is required', minLength: { value: 3, message: 'Min 3 characters' } })}
//               type="text" placeholder="Your full name"
//               className={`form-control ${errors.name ? 'is-invalid' : ''}`}
//             />
//             {errors.name && <p className="invalid-feedback">{errors.name.message}</p>}
//           </div>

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
//               {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
//               type="password" placeholder="Min 6 characters"
//               className={`form-control ${errors.password ? 'is-invalid' : ''}`}
//             />
//             {errors.password && <p className="invalid-feedback">{errors.password.message}</p>}
//           </div>

//           <button className="btn btn-primary btn-w100 btn-lg" type="submit" disabled={loading}>
//             {loading ? 'Creating account…' : `Create ${role === 'teacher' ? 'Teacher' : 'Student'} Account`}
//           </button>
//         </form>

//         <div className="auth-page__footer">
//           Already have an account?{' '}
//           <Link to="/account/login" style={{ fontWeight: 600, color: '#4f46e5' }}>Sign in</Link>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Register;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { apiUrl } from '../common/Config';
import '../../assets/Login.scss';

function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);

  const {
    handleSubmit,
    register,
    setError,
    formState: { errors }
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const res = await fetch(`${apiUrl}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          ...data,
          role
        })
      });

      const result = await res.json();

      if (result.status === 200) {
        toast.success('Account created successfully');
        navigate('/account/login');
      } else {
        if (result.error) {
          Object.keys(result.error).forEach((field) => {
            setError(field, {
              message: result.error[field][0]
            });
          });
        } else {
          toast.error(result.message);
        }
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">

        {/* LEFT SIDE */}
        <div className="register-left">
          <div>
            <div className="register-logo">
              <div className="logo-box"></div>
              Smart <span>Learn</span>
            </div>

            <h1>
              Start teaching or
              <br />
              learning today
            </h1>

            <p>
              Choose your path — share your expertise as a teacher
              or gain new skills as a student.
            </p>

            <div className="feature-card">
              <h4>For Teachers</h4>

              <ul>
                <li>Create unlimited courses</li>
                <li>Earn from every enrollment</li>
              </ul>
            </div>

            <div className="feature-card">
              <h4>For Students</h4>

              <ul>
                <li>Access 600+ courses</li>
                <li>Track progress & earn certificates</li>
              </ul>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="register-right">

          <div className="register-form">

            <div className="brand-small">
              Smart <span>Learn</span>
            </div>

            <h2>Create account</h2>

            <p className="subtitle">
              Join thousands of learners and teachers
            </p>

            {/* Role Switch */}
            <div className="role-switch">
              <button
                type="button"
                className={role === 'student' ? 'active' : ''}
                onClick={() => setRole('student')}
              >
                Student
              </button>

              <button
                type="button"
                className={role === 'teacher' ? 'active' : ''}
                onClick={() => setRole('teacher')}
              >
                Teacher
              </button>
            </div>

            <div
              className={`role-info ${
                role === 'teacher'
                  ? 'teacher'
                  : 'student'
              }`}
            >
              {role === 'student'
                ? 'Students can browse, enroll in, and watch courses.'
                : 'Teachers can create and publish courses.'}
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>

              <div className="form-group">
                <label>Full Name</label>

                <input
                  type="text"
                  placeholder="Your full name"
                  {...register('name', {
                    required: 'Name is required',
                    minLength: {
                      value: 3,
                      message: 'Minimum 3 characters'
                    }
                  })}
                  className={errors.name ? 'error' : ''}
                />

                {errors.name && (
                  <small className="error-text">
                    {errors.name.message}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register('email', {
                    required: 'Email is required'
                  })}
                  className={errors.email ? 'error' : ''}
                />

                {errors.email && (
                  <small className="error-text">
                    {errors.email.message}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Password</label>

                <input
                  type="password"
                  placeholder="Min 6 characters"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Minimum 6 characters'
                    }
                  })}
                  className={errors.password ? 'error' : ''}
                />

                {errors.password && (
                  <small className="error-text">
                    {errors.password.message}
                  </small>
                )}
              </div>

              <button
                type="submit"
                className="register-btn"
                disabled={loading}
              >
                {loading
                  ? 'Creating Account...'
                  : `Create ${
                      role === 'teacher'
                        ? 'Teacher'
                        : 'Student'
                    } Account`}
              </button>

            </form>

            <div className="signin-link">
              Already have an account?
              <Link to="/account/login">
                Sign in
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;