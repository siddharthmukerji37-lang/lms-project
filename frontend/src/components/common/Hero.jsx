// import React from 'react'
// import HeroImg from  '../../assets/images/hero-4.png'
// const Hero = () => {
//   return (
//     <>
//         <section className='section-1'>
//         <div className='container '>
//             <div className="row align-items-center">
//                 <div className="col-md-6">
//                     <h1 className="display-3 fw-bold">Learn Anytime, Anywhere</h1>
//                     <p className="lead">Join our Learning Management System and explore a wide range of courses to enhance your skills and achieve your goals.</p>
//                     <a href="#courses" className="btn btn-white">Explore Courses</a>
//                 </div>
//                 <div className="col-md-6 text-center">
//                     <img src={HeroImg} alt="Student Learning" className="img-fluid "/>
//                 </div>
//             </div>            
//         </div>
//     </section>
//     </>
//   )
// }

// export default Hero


import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className="lms-hero">
      <div className="container">
        <div className="lms-hero__grid">
          <div>
            <div className="lms-hero__eyebrow">
              <span />
              Trusted by 50,000+ learners
            </div>
            <h1>
              Learn Anytime,<br />
              <span>Anywhere, Anything</span>
            </h1>
            <p>
              Join our Learning Management System and explore thousands of expert-led courses
              to enhance your skills and achieve your goals.
            </p>
            <div className="lms-hero__actions">
              <Link to="/courses" className="btn btn-primary btn-lg">Explore Courses</Link>
              <Link to="/account/register" className="btn btn-white btn-lg">Start for Free</Link>
            </div>
            <div className="lms-hero__stats">
              <div className="lms-hero__stats-item">
                <strong>50K+</strong>
                <span>Active Students</span>
              </div>
              <div className="lms-hero__stats-item">
                <strong>2,000+</strong>
                <span>Expert Courses</span>
              </div>
              <div className="lms-hero__stats-item">
                <strong>98%</strong>
                <span>Satisfaction Rate</span>
              </div>
            </div>
          </div>

          <div className="lms-hero__visual">
            <div className="lms-hero__orb">🎓</div>
            <div className="lms-hero__float-badge">
              <span>🔥</span> 2,000+ Courses
            </div>
            <div className="lms-hero__float-badge">
              <span>⭐</span> 4.9 Rating
            </div>
            <div className="lms-hero__float-badge">
              <span>🎯</span> Expert Teachers
            </div>
            <div className="lms-hero__float-badge">
              <span>✅</span> Certificate Ready
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;


