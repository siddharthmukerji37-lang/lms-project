// import React from 'react'
// import { Link } from 'react-router-dom'

// function CourseEnrolled({enrollment}) {
//     return (
//         <div className="col-md-4">
//             <div className='card border-0'>
//                 <div className='card-img-top'>
//                     {
//                         enrollment.course.course_small_image &&  <img src={enrollment?.course?.course_small_image} alt="" className='img-fluid' />
//                     }
//                     {
//                         enrollment?.course?.course_small_image == '' &&  <img src={`https://placehold.co/600x350?text=${enrollment?.course.title}`} alt="" className='img-fluid' />
//                     }
//                 </div>
//                 <div className='card-body'>
//                     <div className="card-title">
//                         {enrollment?.course.title}
//                     </div>
//                     <div className="meta d-flex py-2">
//                         <div className="level">
//                             <div className="d-flex align-items-center">
//                                 <div className="icon">
//                                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-briefcase" viewBox="0 0 16 16">
//                                         <path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H1.5A1.5 1.5 0 0 0 0 4.5v8A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 14.5 3H11v-.5A1.5 1.5 0 0 0 9.5 1zm0 1h3a.5.5 0 0 1 .5.5V3H6v-.5a.5.5 0 0 1 .5-.5m1.886 6.914L15 7.151V12.5a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5V7.15l6.614 1.764a1.5 1.5 0 0 0 .772 0M1.5 4h13a.5.5 0 0 1 .5.5v1.616L8.129 7.948a.5.5 0 0 1-.258 0L1 6.116V4.5a.5.5 0 0 1 .5-.5" />
//                                     </svg>
//                                 </div>
//                                 <div className="text ps-2">{enrollment?.course?.level?.name}</div>
//                             </div>
//                         </div>
//                         <div className="student ps-4">
//                             <div className="d-flex align-items-center">
//                                 <div className="icon">
//                                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-people" viewBox="0 0 16 16">
//                                         <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1zm-7.978-1L7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002-.014.002zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4m3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6.936 9.28a6 6 0 0 0-1.23-.247A7 7 0 0 0 5 9c-4 0-5 3-5 4q0 1 1 1h4.216A2.24 2.24 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816M4.92 10A5.5 5.5 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275ZM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0m3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />
//                                     </svg>
//                                 </div>
//                                 <div className="text ps-2">{enrollment?.course?.enrollments_count}</div>
//                             </div>
//                         </div>
//                         <div className="rating ps-4">
//                             <div className="d-flex align-items-center">
//                                 <div className="icon">
//                                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-star-fill" viewBox="0 0 16 16">
//                                         <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z" />
//                                     </svg>
//                                 </div>
//                                 <div className="text ps-2">{enrollment?.course?.rating}</div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//                 <div className="card-footer bg-white">
//                     <div className="d-flex py-2 justify-content-between align-items-center">
//                         <div className="add-to-cart">
//                             <Link to={`/account/watch-course/${enrollment?.course_id}`} className="btn btn-primary" >Watch Now</Link>
//                         </div>
//                         <Link to={`/account/leave-rating/${enrollment?.course_id}`}>Leave Rating</Link>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     )
// }

// export default CourseEnrolled



import { Link } from 'react-router-dom';

function CourseEnrolled({ enrollment }) {
  const course = enrollment?.course;
  const progress = enrollment?.progress || 0;

  return (
    <div className="col-lg-4 col-md-6">
      <div className="course-card card" style={{ height: '100%' }}>
        <div className="course-card__thumb">
          <img
            src={course?.course_small_image || `https://placehold.co/600x340/6c47ff/fff?text=${encodeURIComponent(course?.title || 'Course')}`}
            alt={course?.title}
          />
          <div className="course-card__thumb-overlay" />
          {progress >= 100 && (
            <div style={{
              position: 'absolute', top: 12, right: 12,
              background: '#10b981', color: '#fff',
              borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700,
            }}>✓ Completed</div>
          )}
        </div>
        <div className="card-body">
          {course?.category?.name && (
            <div className="course-card__cat">{course.category.name}</div>
          )}
          <div className="course-card__title">{course?.title}</div>
          <div className="course-card__meta">
            {course?.level?.name && <span>📋 {course.level.name}</span>}
            {course?.enrollments_count !== undefined && <span>👥 {course.enrollments_count}</span>}
            {course?.rating && <span>⭐ {course.rating}</span>}
          </div>

          {/* Progress bar */}
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>Progress</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: progress >= 100 ? '#10b981' : '#6c47ff' }}>{progress}%</span>
            </div>
            <div className="progress">
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
        <div className="card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to={`/account/watch-course/${enrollment?.course_id}`} className="btn btn-primary btn-sm">
            {progress > 0 ? 'Continue →' : 'Start Learning'}
          </Link>
          <Link
            to={`/account/leave-rating/${enrollment?.course_id}`}
            style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}
          >
            ⭐ Rate
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CourseEnrolled;

