// import React from 'react'
// import { Link } from 'react-router-dom'

// function Footer() {
//   return (
//     <footer >
//       <div className='pt-5 container mt-5'>
//         <div className='row pb-3 gy-4 justify-content-center'>

//           <div className='col-lg-3 col-12'>
//             <div className='col-lg-12 col-md-6 col-12 pe-lg-5'>
//               <h2>LMS</h2>
//               <p>Join our Learning Management System and explore a wide range of courses to enhance your skills and achieve your goals.</p>
//             </div>
//           </div>

//           <div className='col-lg-3 col-md-6 col-12'>
//             <h2>Popular Categories</h2>
//             <ul>
//               <li><Link to={`/`}>Digital Marketing</Link></li>
//               <li><Link to={`/`}>Web Development</Link></li>
//               <li><Link to={`/`}>Machine Learning</Link></li>
//               <li><Link to={`/`}>Web Design</Link></li>
//               <li><Link to={`/`}>Logo Design</Link></li>
//               <li><Link to={`/`}>Graphic Design</Link></li>
//             </ul>
//           </div>

//           <div className='col-lg-3 col-md-6 col-12'>
//             <h2>Quick Links</h2>
//             <ul>
//               <li><Link to={`/account/login`}>Login</Link></li>
//               <li><Link to={`/account/register`}>Register</Link></li>
//               <li><Link to={`/account/dashboard`}>My Account</Link></li>
//               <li><Link to={`/courses`}>Courses</Link></li>
//             </ul>
//           </div>

//         </div>
//         <div className='row copyright'>
//           <div className='col-md-12 text-center py-4'>
//             &copy; 2025 All Rights Reserverd
//           </div>
//         </div>
//       </div>
//     </footer>
//   )
// }

// export default Footer


import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="lms-footer">
      <div className="container">
        <div className="lms-footer__grid">
          <div>
            <div className="lms-footer__brand">
              <span className="brand-icon">🎓</span>
              Smart<em>Learn</em>
            </div>
            <p className="lms-footer__tagline">
              Empowering learners and educators worldwide with quality online education.
            </p>
            <div className="lms-footer__social">
              <a href="#" aria-label="Twitter">𝕏</a>
              <a href="#" aria-label="LinkedIn">in</a>
              <a href="#" aria-label="YouTube">▶</a>
              <a href="#" aria-label="Instagram">◉</a>
            </div>
          </div>

          <div>
            <div className="lms-footer__heading">Categories</div>
            <ul>
              <li><Link to="/courses?category=web">Web Development</Link></li>
              <li><Link to="/courses?category=design">UI/UX Design</Link></li>
              <li><Link to="/courses?category=data">Data Science</Link></li>
              <li><Link to="/courses?category=marketing">Digital Marketing</Link></li>
              <li><Link to="/courses?category=ml">Machine Learning</Link></li>
            </ul>
          </div>

          <div>
            <div className="lms-footer__heading">Quick Links</div>
            <ul>
              <li><Link to="/courses">Browse Courses</Link></li>
              <li><Link to="/account/login">Sign In</Link></li>
              <li><Link to="/account/register">Get Started</Link></li>
              <li><Link to="/account/dashboard">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <div className="lms-footer__heading">Support</div>
            <ul>
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
              <li><a href="#">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="lms-footer__bottom">
          © {new Date().getFullYear()} SmartLearn. All rights reserved. Built for learners everywhere.
        </div>
      </div>
    </footer>
  );
}

export default Footer;


