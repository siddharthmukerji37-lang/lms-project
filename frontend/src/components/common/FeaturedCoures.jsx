// import React, { useEffect, useState } from 'react'
// import Course from './Course'
// import { apiUrl, token } from './Config';
// function FeaturedCoures() {
//     const [featurCourses, setFeaturCourses] = useState([]);

//     const fetchfeaturCourses = async () => {
//         await fetch(`${apiUrl}/fetch-featured-courses`, {
//             method: 'GET',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 // 'authorization': `Bearer ${token}`
//             }
//         })
//             .then(res => res.json())
//             .then(result => {

//                 if (result.status == 200) {
//                     setFeaturCourses(result.data)
//                 } else {
//                     console.log("something went wrong ");

//                 }

//             })

//     }

//     useEffect(() => {
//         fetchfeaturCourses();
//     }, [])

//     return (
//         <section className='section-3 my-5'>
//             <div className="container">
//                 <div className='section-title py-3  mt-4'>
//                     <h2 className='h3'>Featured Courses</h2>
//                     <p>Discover courses designed to help you excel in your professional and personal growth.</p>
//                 </div>
//                 <div className="row gy-4">
//                     {
//                         featurCourses && featurCourses.map(featurCourse => {
//                             return (
//                                 <Course
//                                 key={featurCourse.id}
//                                    featurCourse={featurCourse}
//                                     customClasses="col-lg-3 col-md-6"
//                                 />
//                             )
//                         })
//                     }
//                 </div>
//             </div>
//         </section>
//     )
// }

// export default FeaturedCoures



import { useEffect, useState } from 'react';
import Course from './Course';
import { apiUrl, token } from './Config';
import { Link } from 'react-router-dom';

function FeaturedCoures() {
  const [featurCourses, setFeaturCourses] = useState([]);

  const fetchfeaturCourses = async () => {
    await fetch(`${apiUrl}/fetch-featured-courses`, {
      method: 'GET',
      headers: { 'Content-type': 'application/json', 'Accept': 'application/json' }
    }).then(res => res.json()).then(result => {
      if (result.status == 200) setFeaturCourses(result.data);
    });
  };

  useEffect(() => { fetchfeaturCourses(); }, []);

  return (
    <section className="section-pad" style={{ background: '#f8fafc' }}>
      <div className="container">
        <div className="section-heading">
          <div className="eyebrow">Featured</div>
          <h2>Top-Rated Courses</h2>
          <p>Discover courses designed to help you excel in your professional and personal growth.</p>
        </div>
        <div className="row gy-4">
          {featurCourses && featurCourses.map(featurCourse => (
            <Course
              key={featurCourse.id}
              featurCourse={featurCourse}
              customClasses="col-lg-3 col-md-6"
            />
          ))}
        </div>
        {featurCourses.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: 48 }}>
            <Link to="/courses" className="btn btn-outline-primary btn-lg">
              Browse All Courses →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedCoures;

