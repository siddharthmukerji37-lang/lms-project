// import React, { useEffect, useReducer, useState } from 'react'
// import { useForm } from 'react-hook-form';
// import { apiUrl, token } from '../../../common/Config';
// import toast from 'react-hot-toast';
// import Accordion from 'react-bootstrap/Accordion';
// import UpdateChapter from './UpdateChapter';
// import CreateLesson from './CreateLesson';
// import { Link, Links } from 'react-router-dom';
// import { FaPlus } from "react-icons/fa";
// import { BsPencilSquare } from "react-icons/bs";
// import { FaTrashCan } from "react-icons/fa6";
// import LessonsShort from './LessonsShort';
// import SortChapter from './SortChapter';
// import { AiOutlineDrag } from "react-icons/ai";

// const ManageChapter = ({ course, params }) => {
//     const { register, handleSubmit, formState: { errors }, reset } = useForm();
//     const [loading, setLoading] = useState(false);
//     // const [chapters, setChapter] = useState([]);
//     const [chapterData, setChapterData] = useState()
//     const [lessonsData, setLessonsData] = useState([])

//     //update chapter model
//     const [showChapter, setShowChapter] = useState(false);
//     const handleClose = () => setShowChapter(false);
//     const handleShow = (chapter) => {
//         setShowChapter(true);
//         setChapterData(chapter);
//     }
//     //create lesson model
//     const [showLessonModel, setShowLessonModel] = useState(false);
//     const handleCloselessonModel = () => setShowLessonModel(false);
//     const handleShowLessonModel = () => {
//         setShowLessonModel(true);

//     }
//     //sort lesson model
//     const [showLessonShortModel, setshowLessonShortModel] = useState(false);
//     const handleCloseLessonShortModel = () => setshowLessonShortModel(false);
//     const handleShowLessonShortModel = (lessons) => {
//         setLessonsData(lessons)
//         setshowLessonShortModel(true);
//     }

//     //sort chapter model
//     const [showChapterSortModel, setshowChapterShortModel] = useState(false);
//     const handleCloseChapterShortModel = () => setshowChapterShortModel(false);
//     const handleShowChapterShortModel = (lessons) => {
//         // showChapterSortModel(lessons)
//         setshowChapterShortModel(true);
//     }

//     const chapterreducer = (state, action) => {
//         switch (action.type) {
//             case "SET_CHAPTERS":
//                 return action.payload;
//             case "ADD_CHAPTER":
//                 return [...state, action.payload]

//             case "UPDATE_CHAPTER":
//                 return state.map(chapter => {
//                     if (chapter.id === action.payload.id) {
//                         return action.payload;
//                     }
//                     return chapter;
//                 })

//             case "DELETE_CHAPTER":
//                 return state.filter(chapter => chapter.id != action.payload)

//             case "ADD_LESSON":
//                 return state.map(chapter => {
//                     if (chapter.id == action.payload.chapter_id) {
//                         return {
//                             ...chapter,
//                             lessons: [...(chapter.lessons || []), action.payload]
//                         };
//                     }
//                     return chapter;
//                 })
//             case "SORT_LESSONS":
//                 if (!action.payload || action.payload.length === 0) return state;
//                 return state.map(chapter => {
//                     // match chapter by first lesson's chapter_id
//                     if (chapter.id == action.payload[0].chapter_id) {
//                         return {
//                             ...chapter,
//                             lessons: action.payload  // ✅ replace with reordered lessons
//                         };
//                     }
//                     return chapter;
//                 })
//             default:
//                 return state;
//         }

//     }

//     const [chapters, setChapters] = useReducer(chapterreducer, []);

//     const onSubmit = async (data) => {
//         setLoading(true)
//         const formData = { ...data, course_id: params.id }

//         await fetch(`${apiUrl}/chapters`, {
//             method: 'POST',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 'authorization': `Bearer ${token}`
//             },
//             body: JSON.stringify(formData)

//         })
//             .then(res => res.json())
//             .then(result => {
//                 setLoading(false)

//                 if (result.status == 200) {
//                     // const newChapter = [...chapters, result.data]
//                     // setChapter(newChapter)
//                     setChapters({ type: "ADD_CHAPTER", payload: result.data })
//                     toast.success(result.message)
//                     reset();
//                 } else {
//                     console.log("Something went worng");

//                 }
//             })
//     }

//     const deleteChapter = async (id) => {
//         if (confirm("Are you want to delete")) {
//             await fetch(`${apiUrl}/chapters/${id}`, {
//                 method: 'DELETE',
//                 headers: {
//                     'Content-type': 'application/json',
//                     'Accept': 'application/json',
//                     'authorization': `Bearer ${token}`
//                 },


//             })
//                 .then(res => res.json())
//                 .then(result => {

//                     if (result.status == 200) {
//                         setChapters({ type: "DELETE_CHAPTER", payload: id })
//                         toast.success(result.message)
//                         reset();
//                     } else {
//                         console.log("Something went worng");

//                     }
//                 })

//         }
//     }

//     const deleteLesson = async (id) => {
//         if (confirm("Are you want to delete")) {
//             await fetch(`${apiUrl}/lessons/${id}`, {
//                 method: 'DELETE',
//                 headers: {
//                     'Content-type': 'application/json',
//                     'Accept': 'application/json',
//                     'authorization': `Bearer ${token}`
//                 },
//             })
//                 .then(res => res.json())
//                 .then(result => {

//                     if (result.status == 200) {
//                         setChapters({ type: "UPDATE_CHAPTER", payload: result.chapter })
//                         toast.success(result.message)
//                         reset();
//                     } else {
//                         console.log("Something went worng");

//                     }
//                 })
//         }

//     }

//     useEffect(() => {
//     if (course.id && course.chapters) {
//         setChapters({ type: "SET_CHAPTERS", payload: course.chapters })
//     }
// }, [course.id]) 

//     return (
//         <>
//             <div className="card shadow-lg border-0 mt-4">
//                 <div className="card-body p-4">
//                     <div className="d-flex justify-content-between">

//                         <div className='d-flex justify-content-between w-100'>
//                             <h4 className='h5 mb-3'>Chapters</h4>
//                             <div>
//                                 <Link onClick={() => handleShowLessonModel()}><FaPlus size={12} /><strong>Add Lesson</strong></Link>
//                                 <Link className='ms-2' onClick={() => handleShowChapterShortModel()}><AiOutlineDrag  size={12} /><strong>Reorder Chapters</strong></Link>
//                             </div>
//                         </div>
//                     </div>
//                     <form className='mb-4' onSubmit={handleSubmit(onSubmit)}>
//                         <div className='mb-3'>
//                             <input
//                                 {
//                                 ...register("chapter", {
//                                     required: "The chapter field is required"
//                                 })
//                                 }
//                                 type="text"
//                                 className={`form-control ${errors.chapter && 'is-invalid'}`}
//                                 placeholder='chapter' />
//                             {
//                                 errors.chapter && <p className='invalid-feedback'>{errors.chapter.message}</p>
//                             }
//                         </div>
//                         <button className='btn btn-primary'
//                             disabled={loading}
//                         >{loading == false ? 'Save' : 'please wait...'}</button>
//                     </form>
//                     <Accordion >
//                         {
//                             chapters.map((chapter, index) => {
//                                 return (
//                                     <Accordion.Item key={chapter.id} eventKey={index}>
//                                         <Accordion.Header>{chapter.title}</Accordion.Header>
//                                         <Accordion.Body>
//                                             <div className='row'>
//                                                 <div className='col-md-12'>
//                                                     <div className='d-flex justify-content-between mb-2 mt-4'>
//                                                         <h4 className='h5'>Lesson</h4>
//                                                         <Link className='h6' onClick={() => handleShowLessonShortModel(chapter.lessons)} data-discover="true">
//                                                             <strong>Reorder Lesson</strong>
//                                                         </Link>
//                                                     </div>
//                                                 </div>
//                                                 <div className='col-md-12'>
//                                                     {
//                                                         chapter.lessons && chapter.lessons.map(lesson => {
//                                                             return (
//                                                                 <div key={lesson.id} className='card shadow px-3 py-2 mb-2'>
//                                                                     <div className='row'>
//                                                                         <div className='col-md-7'>
//                                                                             {lesson.title}
//                                                                         </div>
//                                                                         <div className='col-md-5 text-end'>
//                                                                             {
//                                                                                 lesson.duration > 0 && <small className='fw-bold text-muted me-2'>20 min</small>
//                                                                             }

//                                                                             {
//                                                                                 lesson.is_free_preview == "yes" && <span className='badge bg-success'>Priview</span>
//                                                                             }

//                                                                             <Link to={`/account/courses/edit-lesson/${lesson.id}/${course.id}`} className='ms-2'><BsPencilSquare /></Link>
//                                                                             <Link onClick={() => deleteLesson(lesson.id)} className='ms-2 text-danger'><FaTrashCan /></Link>
//                                                                         </div>

//                                                                     </div>

//                                                                 </div>
//                                                             )
//                                                         })
//                                                     }
//                                                 </div>
//                                                 <div className='col-md-12 mt-3'>
//                                                     <div className='d-flex'>
//                                                         <button
//                                                             onClick={() => deleteChapter(chapter.id)}
//                                                             className='btn btn-danger btn-sm'>Delete chapter</button>
//                                                         <button
//                                                             onClick={() => handleShow(chapter)}
//                                                             className='btn btn-warning btn-sm ms-2'>Update chapter</button>
//                                                     </div>
//                                                 </div>
//                                             </div>




//                                         </Accordion.Body>
//                                     </Accordion.Item>

//                                 )
//                             })
//                         }

//                     </Accordion>
//                 </div>
//             </div>
//             <UpdateChapter
//                 chapterData={chapterData}
//                 showChapter={showChapter}
//                 handleClose={handleClose}
//                 setChapters={setChapters}
//             />
//             <CreateLesson
//                 showLessonModel={showLessonModel}
//                 handleCloselessonModel={handleCloselessonModel}
//                 course={course}
//                 chapters={chapters}
//                 setChapters={setChapters}
//             />

//             <LessonsShort
//                 showLessonShortModel={showLessonShortModel}
//                 handleCloseLessonShortModel={handleCloseLessonShortModel}
//                 lessonsData={lessonsData}
//                 setChapters={setChapters}
//                 setLessonsData={setLessonsData}
//             />
//             <SortChapter
//              showChapterSortModel={showChapterSortModel}
//              handleCloseChapterShortModel={handleCloseChapterShortModel}
//              course={course}
//              setChapters={setChapters}
//              chapters={chapters}
//             />
//         </>
//     )
// }

// export default ManageChapter


import React, { useEffect, useReducer, useState } from 'react'
import { useForm } from 'react-hook-form'
import { apiUrl, token } from '../../../common/Config'
import toast from 'react-hot-toast'
import UpdateChapter from './UpdateChapter'
import CreateLesson from './CreateLesson'
import { Link } from 'react-router-dom'
import { FaPlus } from 'react-icons/fa'
import { BsPencilSquare } from 'react-icons/bs'
import { FaTrashCan } from 'react-icons/fa6'
import LessonsShort from './LessonsShort'
import SortChapter from './SortChapter'
import { AiOutlineDrag } from 'react-icons/ai'

const chapterreducer = (state, action) => {
  switch (action.type) {
    case 'SET_CHAPTERS':    return action.payload
    case 'ADD_CHAPTER':     return [...state, action.payload]
    case 'UPDATE_CHAPTER':  return state.map(c => c.id === action.payload.id ? action.payload : c)
    case 'DELETE_CHAPTER':  return state.filter(c => c.id != action.payload)
    case 'ADD_LESSON':
      return state.map(c => c.id == action.payload.chapter_id
        ? { ...c, lessons: [...(c.lessons || []), action.payload] } : c)
    case 'SORT_LESSONS':
      if (!action.payload?.length) return state
      return state.map(c => c.id == action.payload[0].chapter_id ? { ...c, lessons: action.payload } : c)
    default: return state
  }
}

const ManageChapter = ({ course, params }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm()
  const [loading, setLoading]   = useState(false)
  const [chapterData, setChapterData] = useState()
  const [lessonsData, setLessonsData] = useState([])
  const [openChapter, setOpenChapter] = useState(null)
  const [chapters, setChapters]       = useReducer(chapterreducer, [])

  // Modals
  const [showChapter, setShowChapter]               = useState(false)
  const [showLessonModel, setShowLessonModel]       = useState(false)
  const [showLessonShortModel, setshowLessonShortModel] = useState(false)
  const [showChapterSortModel, setshowChapterShortModel] = useState(false)

  const handleClose             = () => setShowChapter(false)
  const handleShow              = (c) => { setShowChapter(true); setChapterData(c) }
  const handleCloselessonModel  = () => setShowLessonModel(false)
  const handleShowLessonModel   = () => setShowLessonModel(true)
  const handleCloseLessonShortModel   = () => setshowLessonShortModel(false)
  const handleShowLessonShortModel    = (ls) => { setLessonsData(ls); setshowLessonShortModel(true) }
  const handleCloseChapterShortModel  = () => setshowChapterShortModel(false)
  const handleShowChapterShortModel   = () => setshowChapterShortModel(true)

  const onSubmit = async (data) => {
    setLoading(true)
    await fetch(`${apiUrl}/chapters`, {
      method: 'POST',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...data, course_id: params.id })
    }).then(r => r.json()).then(res => {
      setLoading(false)
      if (res.status == 200) { setChapters({ type: 'ADD_CHAPTER', payload: res.data }); toast.success(res.message); reset() }
    })
  }

  const deleteChapter = async (id) => {
    if (!confirm('Delete this chapter and all its lessons?')) return
    await fetch(`${apiUrl}/chapters/${id}`, {
      method: 'DELETE',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(res => {
      if (res.status == 200) { setChapters({ type: 'DELETE_CHAPTER', payload: id }); toast.success(res.message) }
    })
  }

  const deleteLesson = async (id) => {
    if (!confirm('Delete this lesson?')) return
    await fetch(`${apiUrl}/lessons/${id}`, {
      method: 'DELETE',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(res => {
      if (res.status == 200) { setChapters({ type: 'UPDATE_CHAPTER', payload: res.chapter }); toast.success(res.message) }
    })
  }

  useEffect(() => {
    if (course.id && course.chapters) setChapters({ type: 'SET_CHAPTERS', payload: course.chapters })
  }, [course.id])

  return (
    <>
      <div className="section-card">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div className="section-title" style={{ paddingBottom: 0, border: 'none', marginBottom: 4 }}>📚 Course Chapters</div>
            <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>{chapters.length} chapter{chapters.length !== 1 ? 's' : ''} · Drag to reorder</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleShowLessonModel} className="btn btn-primary btn-sm">
              <FaPlus size={11} /> Add Lesson
            </button>
            <button onClick={handleShowChapterShortModel} className="btn btn-ghost btn-sm">
              <AiOutlineDrag size={14} /> Reorder
            </button>
          </div>
        </div>

        {/* Add chapter form */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', gap: 10, marginBottom: 24, padding: '16px', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
          <div style={{ flex: 1 }}>
            <input
              {...register('chapter', { required: 'Chapter title is required.' })}
              type="text"
              className={`form-control ${errors.chapter ? 'is-invalid' : ''}`}
              placeholder="e.g. Introduction to React Hooks"
            />
            {errors.chapter && <p className="invalid-feedback">{errors.chapter.message}</p>}
          </div>
          <button className="btn btn-primary" disabled={loading} style={{ flexShrink: 0 }}>
            {loading ? '⏳' : '+ Add Chapter'}
          </button>
        </form>

        {/* Chapters list */}
        {chapters.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: 14 }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📚</div>
            No chapters yet. Add your first chapter above!
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {chapters.map((chapter, index) => (
            <div key={chapter.id} style={{
              border: '1px solid #e2e8f0', borderRadius: 14, overflow: 'hidden',
              transition: 'box-shadow .2s',
            }}>
              {/* Chapter row */}
              <div
                onClick={() => setOpenChapter(openChapter === chapter.id ? null : chapter.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px',
                  background: openChapter === chapter.id ? '#f0edff' : '#f8fafc',
                  cursor: 'pointer', transition: 'background .15s',
                }}
              >
                <span style={{
                  width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                  background: openChapter === chapter.id ? '#6c47ff' : '#e2e8f0',
                  color: openChapter === chapter.id ? '#fff' : '#64748b',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700,
                }}>{index + 1}</span>

                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{chapter.title}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                    {chapter.lessons?.length || 0} lesson{(chapter.lessons?.length || 0) !== 1 ? 's' : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleShow(chapter) }}
                    style={{ background: '#f0edff', border: 'none', borderRadius: 8, padding: '6px 9px', cursor: 'pointer', color: '#6c47ff', display: 'flex' }}>
                    <BsPencilSquare size={13} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteChapter(chapter.id) }}
                    style={{ background: '#fff1f2', border: 'none', borderRadius: 8, padding: '6px 9px', cursor: 'pointer', color: '#f43f5e', display: 'flex' }}>
                    <FaTrashCan size={13} />
                  </button>
                  <span style={{ color: '#94a3b8', fontSize: 13, marginLeft: 4 }}>
                    {openChapter === chapter.id ? '▲' : '▼'}
                  </span>
                </div>
              </div>

              {/* Lessons */}
              {openChapter === chapter.id && (
                <div style={{ background: '#fff', borderTop: '1px solid #f1f5f9' }}>
                  {chapter.lessons?.length === 0 && (
                    <div style={{ padding: '16px 20px', fontSize: 13, color: '#94a3b8', textAlign: 'center' }}>
                      No lessons yet.{' '}
                      <button onClick={handleShowLessonModel}
                        style={{ background: 'none', border: 'none', color: '#6c47ff', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', fontSize: 13 }}>
                        + Add one
                      </button>
                    </div>
                  )}

                  {chapter.lessons && chapter.lessons.map((lesson, li) => (
                    <div key={lesson.id} style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '11px 20px 11px 58px',
                      borderBottom: li < chapter.lessons.length - 1 ? '1px solid #f8fafc' : 'none',
                      transition: 'background .12s',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                    >
                      <span style={{
                        width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                        background: '#f1f5f9', color: '#64748b',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 10, fontWeight: 700,
                      }}>{li + 1}</span>

                      <span style={{ flex: 1, fontSize: 14, color: '#334155' }}>{lesson.title}</span>

                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                        {lesson.is_free_preview === 'yes' && (
                          <span style={{
                            background: '#d1fae5', color: '#065f46',
                            fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                          }}>FREE</span>
                        )}
                        {lesson.duration > 0 && (
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>
                            {Math.floor(lesson.duration / 60)}:{String(lesson.duration % 60).padStart(2, '0')}
                          </span>
                        )}
                        <Link to={`/account/courses/edit-lesson/${lesson.id}/${course.id}`}
                          style={{ background: '#f0edff', borderRadius: 8, padding: '5px 8px', color: '#6c47ff', display: 'flex' }}>
                          <BsPencilSquare size={12} />
                        </Link>
                        <button onClick={() => deleteLesson(lesson.id)}
                          style={{ background: '#fff1f2', border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', color: '#f43f5e', display: 'flex' }}>
                          <FaTrashCan size={12} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Reorder lessons link */}
                  {chapter.lessons?.length > 1 && (
                    <div style={{ padding: '10px 20px', borderTop: '1px solid #f1f5f9', textAlign: 'right' }}>
                      <button onClick={() => handleShowLessonShortModel(chapter.lessons)}
                        style={{ background: 'none', border: 'none', color: '#6c47ff', cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <AiOutlineDrag size={13} /> Reorder Lessons
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <UpdateChapter chapterData={chapterData} showChapter={showChapter} handleClose={handleClose} setChapters={setChapters} />
      <CreateLesson showLessonModel={showLessonModel} handleCloselessonModel={handleCloselessonModel} course={course} chapters={chapters} setChapters={setChapters} />
      <LessonsShort showLessonShortModel={showLessonShortModel} handleCloseLessonShortModel={handleCloseLessonShortModel} lessonsData={lessonsData} setChapters={setChapters} setLessonsData={setLessonsData} />
      <SortChapter showChapterSortModel={showChapterSortModel} handleCloseChapterShortModel={handleCloseChapterShortModel} course={course} setChapters={setChapters} chapters={chapters} />
    </>
  )
}

export default ManageChapter
