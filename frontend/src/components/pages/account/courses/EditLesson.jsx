// import React, { useEffect, useState, useRef, useMemo } from 'react'
// import Layout from '../../../common/Layout'
// import UserSidebar from '../../../common/UserSidebar'
// import { useForm } from 'react-hook-form';
// import { apiUrl, token } from '../../../common/Config';
// import { Link, useParams } from 'react-router-dom';
// import JoditEditor from 'jodit-react';
// import toast from 'react-hot-toast';
// import LessonVideo from './LessonVideo';

// const EditLesson = ({ placeholder }) => {
//   const [loading, setLoading] = useState(false)
//   const [loaded, setLoaded] = useState(false);
//   const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();
//   const params = useParams();
//   const [chapters, setChapters] = useState();
//   const [lesson, setLesson] = useState([]);

//   const editor = useRef(null);
//   const [content, setContent] = useState('');
//   const [checked, setChecked] = useState(false);

//   const config = useMemo(
//     () => ({
//       readonly: false,
//       placeholder: placeholder || 'Start typings...'
//     }),
//     [placeholder]
//   );


//   const onSubmit = async (data) => {
//     data.description = content
//     setLoading(true)
//     await fetch(`${apiUrl}/lessons/${params.id}`, {
//       method: 'PUT',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json',
//         'authorization': `Bearer ${token}`
//       },
//       body: JSON.stringify(data)
//     })
//       .then(res => res.json())
//       .then(result => {
//         setLoading(false)
//         if (result.status == 200) {
//           toast.success(result.message)
//         } else {
//           console.log("something went wrong ");

//         }

//       })

//   }

//   useEffect(() => {

//     fetch(`${apiUrl}/chapters?course_id=${params.courseId}`, {
//       method: 'GET',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json',
//         'authorization': `Bearer ${token}`
//       },
//     })
//       .then(res => res.json())
//       .then(result => {
//         if (result.status == 200) {
//           setChapters(result.data);
//         } else {
//           console.log("something went wrong ");

//         }

//       })

//     fetch(`${apiUrl}/lessons/${params.id}`, {
//       method: 'GET',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json',
//         'authorization': `Bearer ${token}`
//       },
//     })
//       .then(res => res.json())
//       .then(result => {
//         if (result.status == 200) {
//           setLesson(result.data);
//           reset({
//             lesson: result.data.title,
//             chapter_id: result.data.chapter_id,
//             status: result.data.status,
//             duration: result.data.duration,
//             // title:result.data.title,
//           })
//           setContent(result.data.description)
//           setChecked(result.data.is_free_preview == "yes" ? true : false)
//           setValue('free_preview', result.data.is_free_preview == "yes" ? true : false)
//           setLoaded(true)
//         } else {
//           console.log("something went wrong ");

//         }

//       })

//   }, [])

//   return (
//     <>
//       <Layout>
//         <section className='section-4'>
//           <div className='container pb-5 pt-3'>

//             <div className='row'>
//               <div className='col-md-12 mt-5 mb-3'>
//                 <div className='d-flex justify-content-between'>
//                   <h2 className='h4 mb-0 pb-0'>Edit Lesson</h2>
//                   <Link className='btn btn-primary' to={`/account/courses/edit/${params.courseId}`}>Back</Link>
//                 </div>
//               </div>
//               <div className='col-lg-3 account-sidebar'>
//                 <UserSidebar />
//               </div>
//               <div className='col-lg-9'>
//                 <div className='row'>
//                   <div className='col-md-8'>
//                     <form onSubmit={handleSubmit(onSubmit)}>
//                       <div className='card border-0 shadow-lg'>
//                         <div className='card-body p-4'>
//                           <h4 className='h5 border-bottom pb-3 mb-3'>Basic Information</h4>
//                           <div className="mb-3">
//                             <label className='form-label' htmlFor="title">Title</label>
//                             <input
//                               type="text"
//                               {
//                               ...register('lesson', {
//                                 required: "the title field is required."
//                               })
//                               }
//                               className={`form-control ${errors.lesson && "is-invalid"}`}
//                               placeholder='Title'
//                             />
//                             {
//                               errors.lesson && <p className='invalid-feedback'>{errors.lesson.message}</p>
//                             }
//                           </div>

//                           <div className='mb-3'>
//                             <label className='form-label' htmlFor="category">chapter</label>
//                             <select
//                               className={`form-select ${errors.chapter_id && "is-invalid"}`}
//                               id="chapter"
//                               {
//                               ...register('chapter_id', {
//                                 required: "the chapter field is required."
//                               })
//                               }
//                             >
//                               <option value="">Select a chapters</option>
//                               {
//                                 chapters && chapters.map(chapter => {
//                                   return (
//                                     <option key={chapter.id} value={chapter.id}>{chapter.title}</option>
//                                   )
//                                 })
//                               }
//                             </select>
//                             {
//                               errors.chapter_id && <p className='invalid-feedback'>{errors.chapter_id.message}</p>
//                             }
//                           </div>

//                           <div className="mb-3">
//                             <label className='form-label' htmlFor="title">Duration</label>
//                             <input
//                               type="number"
//                               {
//                               ...register('duration', {
//                                 required: "the duration field is required."
//                               })
//                               }
//                               className={`form-control ${errors.duration && "is-invalid"}`}
//                               placeholder='Duration'
//                             />
//                             {
//                               errors.duration && <p className='invalid-feedback'>{errors.duration.message}</p>
//                             }
//                           </div>

//                           <div className='mb-3'>
//                             <label htmlFor="" className='form-label'>Description</label>
//                             {
//                               loaded ? (
//                                 <JoditEditor
//                                   ref={editor}
//                                   value={content}
//                                   config={config}
//                                   tabIndex={1}
//                                   onBlur={newContent => setContent(newContent)}
//                                   onChange={newContent => {}}
//                                 />
//                               ) : (
//                                 <div className='form-control' style={{ height: '200px' }}>
//                                   Loading...
//                                 </div>
//                               )
//                             }
//                           </div>

//                           <div className='mb-3'>
//                             <label className='form-label' htmlFor="category">Status</label>
//                             <select
//                               className={`form-select ${errors.status && "is-invalid"}`}
//                               id="status"
//                               {
//                               ...register('status', {
//                                 required: "the status field is required."
//                               })
//                               }
//                             >
//                               <option value="1">Active</option>
//                               <option value="0">Block</option>


//                             </select>
//                             {
//                               errors.status && <p className='invalid-feedback'>{errors.status.message}</p>
//                             }
//                           </div>

//                           <div className='d-flex'>

//                             <input
//                               {...register('free_preview')}
//                               onChange={(e) => {
//                                 setChecked(e.target.checked)
//                                 setValue('free_preview', e.target.checked)
//                               }}
//                               checked={checked}
//                               className='form-check-input'
//                               type="checkbox"
//                               id='freeLesson'
//                             />
//                             <label className='form-check-label ms-2' htmlFor="freeLesson" >Free Lesson</label>
//                           </div>

//                           <button className='btn btn-primary mt-3'
//                             disabled={loading}
//                           >{loading == false ? 'Update' : 'please wait...'}</button>

//                         </div>
//                       </div>
//                     </form>
//                   </div>
//                   <div className='col-md-4'>
//                     <LessonVideo
//                       lesson={lesson}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>
//       </Layout>
//     </>
//   )
// }

// export default EditLesson



import React, { useEffect, useState, useRef, useMemo } from 'react'
import Layout from '../../../common/Layout'
import UserSidebar from '../../../common/UserSidebar'
import { useForm } from 'react-hook-form'
import { apiUrl, token } from '../../../common/Config'
import { Link, useParams } from 'react-router-dom'
import JoditEditor from 'jodit-react'
import toast from 'react-hot-toast'
import LessonVideo from './LessonVideo'

const TABS = [
  { id: 'details', label: '📝 Lesson Details' },
  { id: 'video',   label: '🎬 Video Upload' },
]

const EditLesson = ({ placeholder }) => {
  const [loading, setLoading]   = useState(false)
  const [loaded, setLoaded]     = useState(false)
  const [activeTab, setActiveTab] = useState('details')
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm()
  const params   = useParams()
  const [chapters, setChapters] = useState([])
  const [lesson, setLesson]     = useState({})
  const editor   = useRef(null)
  const [content, setContent]   = useState('')
  const [checked, setChecked]   = useState(false)

  const config = useMemo(() => ({
    readonly: false,
    placeholder: placeholder || 'Write lesson description…',
    toolbarAdaptive: false,
    height: 280,
    style: { fontSize: '14px', fontFamily: 'Inter, sans-serif' },
  }), [placeholder])

  const onSubmit = async (data) => {
    data.description = content
    setLoading(true)
    await fetch(`${apiUrl}/lessons/${params.id}`, {
      method: 'PUT',
      headers: {
        'Content-type': 'application/json',
        Accept: 'application/json',
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }).then(r => r.json()).then(result => {
      setLoading(false)
      if (result.status == 200) toast.success(result.message)
      else toast.error('Something went wrong.')
    })
  }

  useEffect(() => {
    // Fetch chapters
    fetch(`${apiUrl}/chapters?course_id=${params.courseId}`, {
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(result => {
      if (result.status == 200) setChapters(result.data)
    })

    // Fetch lesson
    fetch(`${apiUrl}/lessons/${params.id}`, {
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(result => {
      if (result.status == 200) {
        setLesson(result.data)
        reset({
          lesson:     result.data.title,
          chapter_id: result.data.chapter_id,
          status:     result.data.status,
          duration:   result.data.duration,
        })
        setContent(result.data.description)
        const isFree = result.data.is_free_preview === 'yes'
        setChecked(isFree)
        setValue('free_preview', isFree)
        setLoaded(true)
      }
    })
  }, [])

  const durationMins = lesson.duration ? Math.floor(lesson.duration / 60) : 0
  const durationSecs = lesson.duration ? lesson.duration % 60 : 0

  return (
    <Layout>
      <div className="account-layout">
        <div className="container">
          <div className="account-layout__grid">
            <UserSidebar />

            <div>
              {/* ── Page Header ─────────────────────────────────────── */}
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                marginBottom: 24, flexWrap: 'wrap', gap: 14,
              }}>
                <div>
                  <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 6, display: 'flex', gap: 6, alignItems: 'center' }}>
                    <Link to="/account/my-courses" style={{ color: '#6c47ff' }}>My Courses</Link>
                    <span>›</span>
                    <Link to={`/account/courses/edit/${params.courseId}`} style={{ color: '#6c47ff' }}>Edit Course</Link>
                    <span>›</span>
                    <span>Edit Lesson</span>
                  </div>
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, letterSpacing: '-.02em' }}>
                    Edit Lesson
                  </h2>
                  {lesson?.title && (
                    <p style={{ color: '#64748b', margin: '5px 0 0', fontSize: 14, maxWidth: 440, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {lesson.title}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
                  {/* Quick stats */}
                  {lesson.duration > 0 && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 7,
                      background: '#f0edff', borderRadius: 10, padding: '7px 14px',
                      fontSize: 13, fontWeight: 600, color: '#6c47ff',
                    }}>
                      ⏱ {durationMins}:{String(durationSecs).padStart(2, '0')} min
                    </div>
                  )}
                  {checked && (
                    <span style={{
                      background: '#d1fae5', color: '#065f46',
                      fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 20,
                    }}>🆓 Free Preview</span>
                  )}
                  <span className={`badge ${lesson.status == 1 ? 'badge-green' : 'badge-amber'}`}
                    style={{ fontSize: 12, padding: '5px 12px' }}>
                    {lesson.status == 1 ? '● Active' : '○ Inactive'}
                  </span>
                  <Link to={`/account/courses/edit/${params.courseId}`} className="btn btn-ghost btn-sm">
                    ← Back to Course
                  </Link>
                </div>
              </div>

              {/* ── Tab navigation ──────────────────────────────────── */}
              <div style={{
                display: 'flex', gap: 4,
                background: '#fff', borderRadius: 14,
                border: '1px solid #e2e8f0', padding: 6,
                marginBottom: 20,
              }}>
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      padding: '9px 20px', borderRadius: 10, border: 'none',
                      fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      transition: 'all .15s',
                      background: activeTab === tab.id ? '#f0edff' : 'transparent',
                      color: activeTab === tab.id ? '#6c47ff' : '#64748b',
                    }}
                  >{tab.label}</button>
                ))}
              </div>

              {/* ── Tab: Lesson Details ─────────────────────────────── */}
              {activeTab === 'details' && (
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="section-card">
                    <div className="section-title">📝 Basic Information</div>

                    {/* Title */}
                    <div className="form-group">
                      <label className="form-label">Lesson Title *</label>
                      <input
                        {...register('lesson', { required: 'Title is required.' })}
                        type="text"
                        className={`form-control ${errors.lesson ? 'is-invalid' : ''}`}
                        placeholder="e.g. Introduction to React Hooks"
                      />
                      {errors.lesson && <p className="invalid-feedback">{errors.lesson.message}</p>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      {/* Chapter */}
                      <div className="form-group">
                        <label className="form-label">Chapter *</label>
                        <select
                          {...register('chapter_id', { required: 'Chapter is required.' })}
                          className={`form-select ${errors.chapter_id ? 'is-invalid' : ''}`}
                        >
                          <option value="">Select a chapter</option>
                          {chapters.map(chapter => (
                            <option key={chapter.id} value={chapter.id}>{chapter.title}</option>
                          ))}
                        </select>
                        {errors.chapter_id && <p className="invalid-feedback">{errors.chapter_id.message}</p>}
                      </div>

                      {/* Duration */}
                      <div className="form-group">
                        <label className="form-label">Duration <span style={{ color: '#94a3b8', fontSize: 11, fontWeight: 400 }}>(in seconds)</span></label>
                        <input
                          {...register('duration', { required: 'Duration is required.' })}
                          type="number"
                          min="0"
                          className={`form-control ${errors.duration ? 'is-invalid' : ''}`}
                          placeholder="e.g. 360 for 6 minutes"
                        />
                        {errors.duration && <p className="invalid-feedback">{errors.duration.message}</p>}
                        {/* Helper hint */}
                        <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 5, fontWeight: 500 }}>
                          💡 {lesson.duration ? `Currently: ${durationMins}m ${durationSecs}s` : 'Enter total seconds'}
                        </p>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select
                        {...register('status', { required: 'Status is required.' })}
                        className={`form-select ${errors.status ? 'is-invalid' : ''}`}
                      >
                        <option value="1">✅ Active — visible to enrolled students</option>
                        <option value="0">🚫 Inactive — hidden from students</option>
                      </select>
                      {errors.status && <p className="invalid-feedback">{errors.status.message}</p>}
                    </div>

                    {/* Description */}
                    <div className="form-group">
                      <label className="form-label">Lesson Description</label>
                      <div style={{
                        border: '1.5px solid #e2e8f0', borderRadius: 12, overflow: 'hidden',
                        transition: 'border-color .15s',
                      }}>
                        {loaded ? (
                          <JoditEditor
                            ref={editor}
                            value={content}
                            config={config}
                            tabIndex={1}
                            onBlur={newContent => setContent(newContent)}
                            onChange={() => {}}
                          />
                        ) : (
                          <div style={{
                            height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#94a3b8', fontSize: 14, background: '#f8fafc',
                          }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{
                                width: 16, height: 16, border: '2px solid #e2e8f0', borderTopColor: '#6c47ff',
                                borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite',
                              }} />
                              Loading editor…
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Divider */}
                    <div style={{ borderTop: '1px solid #f1f5f9', margin: '20px 0 20px' }} />

                    {/* Free Preview toggle */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      background: checked ? '#f0edff' : '#f8fafc',
                      border: `1.5px solid ${checked ? '#c4b8ff' : '#e2e8f0'}`,
                      borderRadius: 14, padding: '16px 20px',
                      transition: 'all .2s', cursor: 'pointer',
                    }}
                      onClick={() => {
                        const newVal = !checked
                        setChecked(newVal)
                        setValue('free_preview', newVal)
                      }}
                    >
                      {/* Custom toggle */}
                      <div style={{
                        width: 46, height: 26, borderRadius: 13, flexShrink: 0,
                        background: checked ? '#6c47ff' : '#cbd5e1',
                        position: 'relative', transition: 'background .2s',
                      }}>
                        <div style={{
                          width: 20, height: 20, borderRadius: '50%', background: '#fff',
                          position: 'absolute', top: 3,
                          left: checked ? 23 : 3,
                          transition: 'left .2s',
                          boxShadow: '0 1px 4px rgba(0,0,0,.2)',
                        }} />
                      </div>
                      <input
                        {...register('free_preview')}
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}}
                        style={{ display: 'none' }}
                        id="freeLesson"
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: checked ? '#6c47ff' : '#334155' }}>
                          🆓 Free Preview Lesson
                        </div>
                        <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                          Allow non-enrolled students to watch this lesson for free
                        </div>
                      </div>
                    </div>

                    {/* Submit */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 20, borderTop: '1px solid #f1f5f9', marginTop: 20, gap: 12 }}>
                      <Link to={`/account/courses/edit/${params.courseId}`} className="btn btn-ghost">
                        Cancel
                      </Link>
                      <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{
                              width: 14, height: 14, border: '2px solid rgba(255,255,255,.4)',
                              borderTopColor: '#fff', borderRadius: '50%',
                              display: 'inline-block', animation: 'spin 0.7s linear infinite',
                            }} />
                            Saving…
                          </span>
                        ) : '💾 Save Changes'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* ── Tab: Video Upload ────────────────────────────────── */}
              {activeTab === 'video' && (
                <LessonVideo lesson={lesson} />
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Layout>
  )
}

export default EditLesson

