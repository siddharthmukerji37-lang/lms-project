import React, { useEffect, useState } from 'react'
import Layout from '../../common/Layout'
import Accordion from 'react-bootstrap/Accordion';
import { MdSlowMotionVideo } from "react-icons/md";
import { IoMdCheckmarkCircleOutline } from "react-icons/io";
import { BsExclamationCircle } from "react-icons/bs";
import ProgressBar from 'react-bootstrap/ProgressBar';
import { Link, useParams } from 'react-router-dom';
import { apiUrl, token } from '../../common/Config';
import toast from 'react-hot-toast';

function WatchCourse() {
  const [course, setCourse] = useState();
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const params = useParams();

  const fetchCourse = async () => {
    setLoading(true);
    setErrorMessage(null);
    await fetch(`${apiUrl}/enroll/${params.id}`, {
      method: 'GET',
      headers: {
        'Content-type': 'application/json',
        'Accept': 'application/json',
        'authorization': `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(result => {
        if (result.status == 200) {
          setCourse(result.data)
          setActiveLesson(result.activeLesson)
          setCompletedLessons(result.completedLessons ?? [])
          setProgress(result.progress)
        } else {
          setCourse(null);
          setErrorMessage(result.message || 'This course is not available right now.');
        }
      })
      .catch(() => {
        setCourse(null);
        setErrorMessage('Something went wrong while loading this course. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      })
  }

  const showLesson=async(lesson)=>{
      setActiveLesson(lesson)
      const data={
        lesson_id:lesson.id,
        chapter_id:lesson.chapter_id,
        course_id:params.id,
      }
       await fetch(`${apiUrl}/save-activity`, {
      method: 'POST',
      headers: {
        'Content-type': 'application/json',
        'Accept': 'application/json',
        'authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(result => {
        if (result.status == 200) {
        } else {
          console.log("something went wrong");
        }
      })

  }

  const markAsComplete =async(activeLesson)=>{
      const data={
        lesson_id:activeLesson.id,
        chapter_id:activeLesson.chapter_id,
        course_id:params.id,
      }
     await fetch(`${apiUrl}/mark-as-complete`, {
      method: 'POST',
      headers: {
        'Content-type': 'application/json',
        'Accept': 'application/json',
        'authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(result => {
        if (result.status == 200) {
          toast.success(result.message)
          setCompletedLessons(result.completedLessons ?? []);
          setProgress(result.progress)
        } else {
          console.log("something went wrong");
        }
      })

  }

  useEffect(() => {
    fetchCourse();
  }, [params.id]);

  return (
    <Layout>
      {
        loading &&
        <div className='text-center py-5 my-5'>
          <div className='spinner-border text-primary' role='status' />
          <p className='mt-3 text-muted'>Loading course…</p>
        </div>
      }

      {
        !loading && errorMessage &&
        <div className='container my-5'>
          <div className='text-center py-5' style={{ maxWidth: 480, margin: '0 auto' }}>
            <BsExclamationCircle size={48} className='text-warning mb-3' />
            <h4 className='mb-2'>No content available</h4>
            <p className='text-muted mb-4'>{errorMessage}</p>
            <Link to='/account/my-learning' className='btn btn-primary px-4'>
              Back to My Learning
            </Link>
          </div>
        </div>
      }

      {
        !loading && !errorMessage && course &&

        <section className='section-5 my-5'>
          <div className='container'>
            <div className='row'>
              <div className='col-md-8'>
                {
                  activeLesson && activeLesson &&
                  <>
                    <div className='video'>
                      <div style={{ marginTop: '1rem' }}>
                        <video
                          key={activeLesson?.id}
                          width=" 100%"
                          height="auto"
                          controls
                          style={{ borderRadius: '6px' }}
                        >
                          <source src={activeLesson?.video_url} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    </div>
                    <div className='meta-content'>
                      <div className='d-flex justify-content-between align-items-center border-bottom pb-2 mb-3 pt-1'>
                        <h3 className='pt-2'>{activeLesson.title}</h3>
                        <div>
                          <Link onClick={()=> markAsComplete(activeLesson)} className={`${completedLessons && completedLessons.includes(activeLesson.id) ? 'disabled' : ''} btn btn-primary px-3`}>
                            Mark as complete <IoMdCheckmarkCircleOutline size={20} /> </Link>
                        </div>
                      </div>
                      <div dangerouslySetInnerHTML={{ __html: activeLesson.description }}>

                      </div>
                    </div>
                  </>
                }
              </div>
              <div className='col-md-4'>
                <div className='card rounded-0'>
                  <div className='card-body'>
                    <div className='h6'>
                      <strong>{course.title}</strong>
                    </div>
                    <div className='py-2'>
                      <ProgressBar now={progress} />
                      <div className='pt-2'>
                        {progress}% complete
                      </div>
                    </div>
                    <Accordion flush>
                      {
                        course && course.chapters.map(chapter => {
                          return (
                            <Accordion.Item eventKey={chapter.id}>
                              <Accordion.Header>{chapter.title}</Accordion.Header>
                              <Accordion.Body className='pt-2 pb-0 ps-0'>
                                <ul className='lessons mb-0'>
                                  {
                                    chapter.lessons && chapter.lessons.map(lesson => {
                                      return (
                                        <li className='pb-2'>
                                          <Link className={`${completedLessons && completedLessons.includes(lesson.id) ? 'text-success' : ''}`} onClick={()=>showLesson(lesson)}>
                                            <MdSlowMotionVideo size={20} /> {lesson.title}
                                          </Link>
                                        </li>
                                      )
                                    })
                                  }


                                </ul>
                              </Accordion.Body>
                            </Accordion.Item>
                          )
                        })
                      }


                    </Accordion>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      }
    </Layout>
  )
}

export default WatchCourse