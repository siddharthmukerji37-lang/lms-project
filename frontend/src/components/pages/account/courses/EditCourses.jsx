// import React, { useEffect, useState } from 'react'
// import Layout from '../../../common/Layout'
// import UserSidebar from '../../../common/UserSidebar'
// import { Link, useNavigate, useParams } from 'react-router-dom'
// import { useForm } from 'react-hook-form'
// import { apiUrl, token } from '../../../common/Config'
// import toast from 'react-hot-toast'
// import ManageOutcome from './ManageOutcome'
// import ManageRequirement from './ManageRequirement'
// import EditCover from './EditCover'
// import ManageChapter from './ManageChapter'

// function EditCourses() {
//     const params = useParams();
//     const[loading,setLoading]=useState(false)
//     const[course,setCourse]=useState([]);

//     const { register, handleSubmit, formState: { errors }, reset } = useForm({
//         defaultValues: async () => {
//             await fetch(`${apiUrl}/courses/${params.id}`, {
//                 method: 'GET',
//                 headers: {
//                     'Content-type': 'application/json',
//                     'Accept': 'application/json',
//                     'authorization': `Bearer ${token}`
//                 },

//             })
//                 .then(res => res.json())
//                 .then(result => {
//                     console.log(result);
//                     if (result.status == 200) {
//                         reset({
//                             title: result.data.title,
//                             category: result.data.category_id,
//                             level: result.data.level_id,
//                             language: result.data.language_id,
//                             description: result.data.description,
//                             sell_price: result.data.price,
//                             cross_price: result.data.cross_price
//                         })
//                         setCourse(result.data);
//                     } else {
//                         console.log("Something went worng");

//                     }
//                 })
//         }
//     });
//     const navigate = useNavigate();
//     const [categories, setCategories] = useState([]);
//     const [levels, setLevels] = useState([]);
//     const [languages, setLanguages] = useState([]);

//     const onSubmit = async (data) => {
//         setLoading(true)
//         await fetch(`${apiUrl}/courses/${params.id}`, {
//             method: 'PUT',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 'authorization': `Bearer ${token}`
//             },
//             body: JSON.stringify(data)
//         })
//             .then(res => res.json())
//             .then(result => {
//                 setLoading(false)
//                 // console.log(result);
//                 if (result.status == 200) {
//                     toast.success(result.message)
//                 } else {
//                     if (result.error && typeof result.error === 'object') {
//                         Object.keys(result.error).forEach(field => {
//                             setError(field, { message: result.error[field][0] }); // [0] gets the first message string
//                         });
//                     }
//                 }
//             })
//     }

//     const courseMetaData = async () => {
//         await fetch(`${apiUrl}/courses/meta-data`, {
//             method: 'GET',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 'authorization': `Bearer ${token}`
//             },

//         })
//             .then(res => res.json())
//             .then(result => {
//                 console.log(result);
//                 if (result.status == 200) {
//                     setCategories(result.categories)
//                     setLevels(result.levels)
//                     setLanguages(result.languages)
//                 } else {
//                     console.log("Something went worng");

//                 }
//             })
//     }
//     const changeStatus=async(course)=>{
//         const status=(course.status == 1) ? 0 : 1
//         await fetch(`${apiUrl}/change-course-status/${course.id}`, {
//             method: 'POST',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 'authorization': `Bearer ${token}`
//             },
//             body: JSON.stringify({status:status})

//         })
//             .then(res => res.json())
//             .then(result => {
                
//                 if (result.status == 200) {
//                    toast.success(result.message)
//                    setCourse({...course,status: result.course.status})
//                 } else {
//                     console.log("Something went worng");

//                 }
//             })

//     }

//     useEffect(() => {
//         courseMetaData();
//     }, []);

//     return (
//         <Layout>
//             <section className='section-4'>
//                 <div className='container pb-5 pt-3'>
//                     <nav aria-label="breadcrumb">
//                         <ol className="breadcrumb">
//                             <li className="breadcrumb-item"><Link to="/account">Account</Link></li>
//                             <li className="breadcrumb-item active" aria-current="page">Edit Course</li>
//                         </ol>
//                     </nav>
//                     <div className='row'>
//                         <div className='col-md-12 mt-5 mb-3'>
//                             <div className='d-flex justify-content-between'>
//                                 <h2 className='h4 mb-0 pb-0'>Edit Course</h2>
//                                 <div>
//                                     {/* {
//                                         course.status == 0 && <Link onClick={()=>changeStatus(course)} className='btn btn-secondary'>Publish</Link>
//                                     } */}
//                                     {
//                                         course.status == 1 && <Link onClick={()=>changeStatus(course)} className='btn btn-primary'>Unpublish</Link>
//                                     }
//                                     <Link to={`/account/my-courses`}  className='btn btn-secondary ms-2'>Back</Link>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className='col-lg-3 account-sidebar'>
//                             <UserSidebar />
//                         </div>
//                         <div className='col-lg-9'>
//                             <div className='row'>
//                                 <div className='col-md-7'>
//                                     <form onSubmit={handleSubmit(onSubmit)}>
//                                         <div className='card border-0 shadow-lg'>
//                                             <div className='card-body p-4'>
//                                                 <h4 className='h5 border-bottom pb-3 mb-3'>Course Details</h4>
//                                                 <div className="mb-3">
//                                                     <label className='form-label' htmlFor="title">Title</label>
//                                                     <input
//                                                         type="text"
//                                                         {
//                                                         ...register('title', {
//                                                             required: "the title field is required."
//                                                         })
//                                                         }
//                                                         className={`form-control ${errors.title && "is-invalid"}`}
//                                                         placeholder='Title'
//                                                     />
//                                                     {
//                                                         errors.title && <p className='invalid-feedback'>{errors.title.message}</p>
//                                                     }
//                                                 </div>
//                                                 <div className='mb-3'>
//                                                     <label className='form-label' htmlFor="category">Category</label>
//                                                     <select
//                                                         className={`form-select ${errors.category && "is-invalid"}`}
//                                                         id="category"
//                                                         {
//                                                         ...register('category', {
//                                                             required: "the category field is required."
//                                                         })
//                                                         }
//                                                     >
//                                                         <option value="">Select a Category</option>
//                                                         {
//                                                             categories && categories.map(category => {
//                                                                 return (
//                                                                     <option key={category.id} value={category.id}>{category.name}</option>
//                                                                 )
//                                                             })
//                                                         }
//                                                     </select>
//                                                     {
//                                                         errors.category && <p className='invalid-feedback'>{errors.category.message}</p>
//                                                     }
//                                                 </div>
//                                                 <div className='mb-3'>
//                                                     <label className='form-label' htmlFor="level">Level</label>
//                                                     <select
//                                                         className={`form-select ${errors.level && "is-invalid"}`}
//                                                         id="level"
//                                                         {
//                                                         ...register('level', {
//                                                             required: "the level field is required."
//                                                         })
//                                                         }
//                                                     >
//                                                         <option value="">Select a Level</option>
//                                                         {
//                                                             levels && levels.map(level => {
//                                                                 return (
//                                                                     <option key={level.id} value={level.id}>{level.name}</option>
//                                                                 )
//                                                             })
//                                                         }
//                                                     </select>
//                                                     {
//                                                         errors.level && <p className='invalid-feedback'>{errors.level.message}</p>
//                                                     }
//                                                 </div>
//                                                 <div className='mb-3'>
//                                                     <label className='form-label' htmlFor="language">Language</label>
//                                                     <select
//                                                         className={`form-select ${errors.language && "is-invalid"}`}
//                                                         id="languages"
//                                                         {
//                                                         ...register('language', {
//                                                             required: "the language field is required."
//                                                         })
//                                                         }
//                                                     >
//                                                         <option value="">Select a Language</option>
//                                                         {
//                                                             languages && languages.map(language => {
//                                                                 return (
//                                                                     <option key={language.id} value={language.id}>{language.name}</option>
//                                                                 )
//                                                             })
//                                                         }
//                                                     </select>
//                                                     {
//                                                         errors.language && <p className='invalid-feedback'>{errors.language.message}</p>
//                                                     }
//                                                 </div>
//                                                 <div className='mb-3'>
//                                                     <label className='form-label' htmlFor="description">Description</label>
//                                                     <textarea
//                                                         rows={5}
//                                                         id="description"
//                                                         placeholder='description'
//                                                         className={`form-control`}
//                                                         {
//                                                         ...register('description', {
//                                                             required: "the description field is required."
//                                                         })
//                                                         }
//                                                     >

//                                                     </textarea>

//                                                 </div>
//                                                 <h4 className='h5 border-bottom pb-3 mb-3'>Pricing</h4>
//                                                 <div className="mb-3">
//                                                     <label className='form-label' htmlFor="sell_price">Sell Price</label>
//                                                     <input
//                                                         type="text"
//                                                         {
//                                                         ...register('sell_price', {
//                                                             required: "the sell_price field is required."
//                                                         })
//                                                         }
//                                                         className={`form-control ${errors.sell_price && "is-invalid"}`}
//                                                         placeholder='Sell Price'
//                                                         id='sell-price'
//                                                     />
//                                                     {
//                                                         errors.sell_price && <p className='invalid-feedback'>{errors.sell_price.message}</p>
//                                                     }
//                                                 </div>

//                                                 <div className="mb-3">
//                                                     <label className='form-label' htmlFor="cross_price">Cross Price</label>
//                                                     <input
//                                                         type="text"
//                                                         {
//                                                         ...register('cross_price', {
//                                                             required: "the cross_price field is required."
//                                                         })
//                                                         }
//                                                         className={`form-control`}
//                                                         placeholder='Cross Price'
//                                                         id='cross-price'
//                                                     />

//                                                 </div>
                                                    
//                                                 <button className='btn btn-primary'
//                                                 disabled={loading}
//                                                 >{loading == false ? 'update':'please wait...'}</button>
//                                             </div>
//                                         </div>
//                                     </form>
//                                     <ManageChapter
//                                       course={course}
//                                       params={params}
//                                     />
//                                 </div>

//                                 <div className="col-md-5">
//                                     <ManageOutcome/>
//                                     <ManageRequirement/>
//                                     <EditCover
//                                     course={course}
//                                     setCourse={setCourse}
//                                     />
                                    
//                                 </div>


//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </section>
//         </Layout>
//     )
// }

// export default EditCourses


import React, { useEffect, useState } from 'react'
import Layout from '../../../common/Layout'
import UserSidebar from '../../../common/UserSidebar'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { apiUrl, token } from '../../../common/Config'
import toast from 'react-hot-toast'
import ManageOutcome from './ManageOutcome'
import ManageRequirement from './ManageRequirement'
import EditCover from './EditCover'
import ManageChapter from './ManageChapter'

const TABS = [
  { id: 'basic',        label: '📝 Basic Info' },
  { id: 'content',      label: '📚 Chapters' },
  { id: 'outcomes',     label: '✅ Outcomes' },
  { id: 'requirements', label: '📋 Requirements' },
  { id: 'cover',        label: '🖼 Cover Image' },
]

function EditCourses() {
  const params = useParams()
  const [loading, setLoading]     = useState(false)
  const [course, setCourse]       = useState([])
  const [activeTab, setActiveTab] = useState('basic')
  const [categories, setCategories] = useState([])
  const [levels, setLevels]         = useState([])
  const [languages, setLanguages]   = useState([])

  const { register, handleSubmit, formState: { errors }, reset, setError } = useForm({
    defaultValues: async () => {
      const res = await fetch(`${apiUrl}/courses/${params.id}`, {
        method: 'GET',
        headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
      })
      const result = await res.json()
      if (result.status == 200) {
        setCourse(result.data)
        return {
          title:       result.data.title,
          category:    result.data.category_id,
          level:       result.data.level_id,
          language:    result.data.language_id,
          description: result.data.description,
          sell_price:  result.data.price,
          cross_price: result.data.cross_price,
        }
      }
    }
  })

  const navigate = useNavigate()

  const onSubmit = async (data) => {
    setLoading(true)
    const res = await fetch(`${apiUrl}/courses/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(data)
    })
    const result = await res.json()
    setLoading(false)
    if (result.status == 200) {
      toast.success(result.message)
    } else {
      if (result.error && typeof result.error === 'object') {
        Object.keys(result.error).forEach(field => setError(field, { message: result.error[field][0] }))
      }
    }
  }

  const courseMetaData = async () => {
    const res = await fetch(`${apiUrl}/courses/meta-data`, {
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    })
    const result = await res.json()
    if (result.status == 200) {
      setCategories(result.categories)
      setLevels(result.levels)
      setLanguages(result.languages)
    }
  }

  const changeStatus = async (course) => {
    const status = course.status == 1 ? 0 : 1
    const res = await fetch(`${apiUrl}/change-course-status/${course.id}`, {
      method: 'POST',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    })
    const result = await res.json()
    if (result.status == 200) {
      toast.success(result.message)
      setCourse({ ...course, status: result.course.status })
    }
  }

  useEffect(() => { courseMetaData() }, [])

  return (
    <Layout>
      <div className="account-layout">
        <div className="container">
          <div className="account-layout__grid">
            <UserSidebar />

            <div>
              {/* Page header */}
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                marginBottom: 24, flexWrap: 'wrap', gap: 14,
              }}>
                <div>
                  <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 6, display: 'flex', gap: 6 }}>
                    <Link to="/account/my-courses" style={{ color: '#6c47ff' }}>My Courses</Link>
                    <span>›</span>
                    <span>Edit Course</span>
                  </div>
                  <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, letterSpacing: '-.02em' }}>
                    Edit Course
                  </h2>
                  {course?.title && (
                    <p style={{ color: '#64748b', margin: '5px 0 0', fontSize: 14, maxWidth: 480, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {course.title}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
                  {/* Status pill */}
                  <span className={`badge ${course.status == 1 ? 'badge-green' : 'badge-amber'}`}
                    style={{ fontSize: 12, padding: '5px 12px' }}>
                    {course.status == 1 ? '● Published' : '○ Draft'}
                  </span>

                  {/* {course.status == 1 && (
                    <button onClick={() => changeStatus(course)} className="btn btn-ghost btn-sm">
                      Unpublish
                    </button>
                  )}
                  {course.status == 0 && (
                    <button onClick={() => changeStatus(course)} className="btn btn-success btn-sm">
                      🚀 Publish
                    </button>
                  )} */}

                  {course?.id && (
                    <Link to={`/detail/${course.id}`} className="btn btn-ghost btn-sm" target="_blank">
                      👁 Preview
                    </Link>
                  )}
                  <Link to="/account/my-courses" className="btn btn-ghost btn-sm">← Back</Link>
                </div>
              </div>

              {/* Tab navigation */}
              <div style={{
                display: 'flex', gap: 4,
                background: '#fff', borderRadius: 14,
                border: '1px solid #e2e8f0', padding: 6,
                marginBottom: 20, overflowX: 'auto',
              }}>
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      padding: '9px 18px', borderRadius: 10, border: 'none',
                      fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      whiteSpace: 'nowrap', transition: 'all .15s',
                      background: activeTab === tab.id ? '#f0edff' : 'transparent',
                      color: activeTab === tab.id ? '#6c47ff' : '#64748b',
                    }}
                  >{tab.label}</button>
                ))}
              </div>

              {/* ── Tab: Basic Info ──────────────────────────────────────── */}
              {activeTab === 'basic' && (
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="section-card">
                    <div className="section-title">📝 Course Details</div>

                    <div className="form-group">
                      <label className="form-label">Course Title *</label>
                      <input
                        {...register('title', { required: 'Title is required.' })}
                        className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                        placeholder="e.g. Complete React 18 Course for Beginners"
                      />
                      {errors.title && <p className="invalid-feedback">{errors.title.message}</p>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div className="form-group">
                        <label className="form-label">Category *</label>
                        <select
                          {...register('category', { required: 'Category is required.' })}
                          className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                        >
                          <option value="">Select category</option>
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        {errors.category && <p className="invalid-feedback">{errors.category.message}</p>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Level *</label>
                        <select
                          {...register('level', { required: 'Level is required.' })}
                          className={`form-select ${errors.level ? 'is-invalid' : ''}`}
                        >
                          <option value="">Select level</option>
                          {levels.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                        {errors.level && <p className="invalid-feedback">{errors.level.message}</p>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Language *</label>
                        <select
                          {...register('language', { required: 'Language is required.' })}
                          className={`form-select ${errors.language ? 'is-invalid' : ''}`}
                        >
                          <option value="">Select language</option>
                          {languages.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                        {errors.language && <p className="invalid-feedback">{errors.language.message}</p>}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Description *</label>
                      <textarea
                        rows={5}
                        {...register('description', { required: 'Description is required.' })}
                        className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                        placeholder="Describe what students will learn…"
                      />
                      {errors.description && <p className="invalid-feedback">{errors.description.message}</p>}
                    </div>

                    {/* Divider */}
                    <div style={{ borderTop: '1px solid #f1f5f9', margin: '24px 0 20px' }} />
                    <div className="section-title" style={{ paddingBottom: 0, border: 'none', marginBottom: 16 }}>💰 Pricing</div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div className="form-group">
                        <label className="form-label">Sell Price ($)</label>
                        <input
                          {...register('sell_price', { required: 'Sell price is required.' })}
                          type="number" step="0.01" min="0"
                          className={`form-control ${errors.sell_price ? 'is-invalid' : ''}`}
                          placeholder="0 for free"
                        />
                        {errors.sell_price && <p className="invalid-feedback">{errors.sell_price.message}</p>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Cross Price ($) <span style={{ color: '#94a3b8', fontSize: 11 }}>optional</span></label>
                        <input
                          {...register('cross_price')}
                          type="number" step="0.01" min="0"
                          className="form-control"
                          placeholder="Original / crossed-out price"
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 16, borderTop: '1px solid #f1f5f9', gap: 12 }}>
                      <Link to="/account/my-courses" className="btn btn-ghost">Cancel</Link>
                      <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? '⏳ Saving…' : '💾 Save Changes'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* ── Tab: Chapters ─────────────────────────────────────────── */}
              {activeTab === 'content' && (
                <ManageChapter course={course} params={params} />
              )}

              {/* ── Tab: Outcomes ─────────────────────────────────────────── */}
              {activeTab === 'outcomes' && (
                <ManageOutcome />
              )}

              {/* ── Tab: Requirements ─────────────────────────────────────── */}
              {activeTab === 'requirements' && (
                <ManageRequirement />
              )}

              {/* ── Tab: Cover Image ──────────────────────────────────────── */}
              {activeTab === 'cover' && (
                <EditCover course={course} setCourse={setCourse} />
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default EditCourses
