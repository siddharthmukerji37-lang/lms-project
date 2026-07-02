// import React from 'react'
// import Layout from '../../../common/Layout'
// import UserSidebar from '../../../common/UserSidebar'
// import { Link, useNavigate } from 'react-router-dom'
// import { useForm } from 'react-hook-form'
// import { apiUrl,token } from '../../../common/Config'
// import toast from 'react-hot-toast'

// function CreateCourse() {

//     const { register,handleSubmit,formState:{errors}}= useForm();
//      const navigate =useNavigate();
//     const onSubmit= async(data)=>{
//            await fetch(`${apiUrl}/courses`, {
//             method: 'post',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 'authorization':`Bearer ${token}`
//             },
//             body: JSON.stringify(data)
//         })
//             .then(res => res.json())
//             .then(result => {
//                 // console.log(result);
//                 if (result.status == 200) {
//                   toast.success(result.message)
//                     navigate('/account/courses/edit/'+result.data.id);
                   
//                 } else {
//                    toast.error(result.message)
//                 }
//             })
//     }
//     return (
//         <Layout>
//             <section className='section-4'>
//                 <div className='container pb-5 pt-3'>
//                     <nav aria-label="breadcrumb">
//                         <ol className="breadcrumb">
//                             <li className="breadcrumb-item"><Link to="/account">Account</Link></li>
//                             <li className="breadcrumb-item active" aria-current="page">create Course</li>
//                         </ol>
//                     </nav>
//                     <div className='row'>
//                         <div className='col-md-12 mt-5 mb-3'>
//                             <div className='d-flex justify-content-between'>
//                                 <h2 className='h4 mb-0 pb-0'>Create Course</h2>
//                             </div>
//                         </div>
//                         <div className='col-lg-3 account-sidebar'>
//                             <UserSidebar />
//                         </div>
//                         <div className='col-lg-9'>
//                             <div className='row'>
//                                 <form onSubmit={handleSubmit(onSubmit)}>
//                                     <div className='card border-0 shadow-lg'>
//                                         <div className='card-body p-4'>
//                                             <div className="mb-3">
//                                                 <label htmlFor="title">title</label>
//                                                 <input
//                                                     type="text"
//                                                     {
//                                                         ...register('title',{
//                                                             required:"the title field is required."
//                                                         })
//                                                     }
//                                                     className={`form-control ${errors.title && "is-invalid"}`}
//                                                     placeholder='Title'
//                                                 />
//                                                 {
//                                                     errors.title && <p className='invalid-feedback'>{errors.title.message}</p>
//                                                 }
//                                             </div>
//                                             <button className='btn btn-primary'>Continue</button>
//                                         </div>

//                                     </div>
//                                 </form>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </section>
//         </Layout>
//     )
// }

// export default CreateCourse


import React, { useEffect, useState } from 'react'
import Layout from '../../../common/Layout'
import UserSidebar from '../../../common/UserSidebar'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { apiUrl, token } from '../../../common/Config'
import toast from 'react-hot-toast'
import { FilePond, registerPlugin } from 'react-filepond'
import 'filepond/dist/filepond.min.css'
import FilePondPluginImageExifOrientation from 'filepond-plugin-image-exif-orientation'
import FilePondPluginImagePreview from 'filepond-plugin-image-preview'
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type'
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css'
registerPlugin(FilePondPluginImageExifOrientation, FilePondPluginImagePreview, FilePondPluginFileValidateType)

const STEPS = [
  { id: 1, label: 'Basic Info',  icon: '📝' },
  { id: 2, label: 'Content',     icon: '📚' },
  { id: 3, label: 'Pricing',     icon: '💰' },
  { id: 4, label: 'Publish',     icon: '🚀' },
]

function CreateCourse() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [courseId, setCourseId] = useState(null)
  const [files, setFiles] = useState([])
  const [categories, setCategories] = useState([])
  const [levels, setLevels]         = useState([])
  const [languages, setLanguages]   = useState([])

  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors }, getValues } = useForm()

  const getToken = () => {
    const raw = localStorage.getItem('userInfoLms')
    return raw ? JSON.parse(raw).token : null
  }

  const fetchMeta = async () => {
    const res = await fetch(`${apiUrl}/courses/meta-data`, {
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${getToken()}` }
    })
    const result = await res.json()
    if (result.status == 200) {
      setCategories(result.categories)
      setLevels(result.levels)
      setLanguages(result.languages)
    }
  }

  useEffect(() => { fetchMeta() }, [])

  const onSubmitStep1 = async (data) => {
    setLoading(true)
    const res = await fetch(`${apiUrl}/courses`, {
      method: 'POST',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(data)
    })
    const result = await res.json()
    setLoading(false)
    if (result.status == 200) {
      toast.success(result.message)
      setCourseId(result.data.id)
      setStep(2)
    } else {
      toast.error(result.message)
    }
  }

  const goToEdit = () => navigate(`/account/courses/edit/${courseId}`)

  return (
    <Layout>
      <div className="account-layout">
        <div className="container">
          <div className="account-layout__grid">
            <UserSidebar />

            <div>
              {/* Page header */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 6, display: 'flex', gap: 6 }}>
                  <Link to="/account/my-courses" style={{ color: '#6c47ff' }}>My Courses</Link>
                  <span>›</span>
                  <span>Create New Course</span>
                </div>
                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, letterSpacing: '-.02em' }}>Create New Course</h2>
                <p style={{ color: '#64748b', margin: '6px 0 0', fontSize: 14 }}>Fill in the details below to publish your course</p>
              </div>

              {/* Step indicator */}
              <div style={{
                background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0',
                padding: '22px 28px', marginBottom: 24,
                display: 'flex', alignItems: 'center', gap: 0,
              }}>
                {STEPS.map((s, i) => (
                  <React.Fragment key={s.id}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, cursor: 'default' }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: '50%',
                        background: step > s.id ? '#6c47ff' : step === s.id ? '#6c47ff' : '#f1f5f9',
                        color: step >= s.id ? '#fff' : '#94a3b8',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 800, fontSize: 14, marginBottom: 7,
                        border: step === s.id ? '3px solid #c4b8ff' : '2px solid transparent',
                        transition: 'all .2s',
                        boxShadow: step === s.id ? '0 0 0 4px rgba(108,71,255,.15)' : 'none',
                      }}>
                        {step > s.id ? '✓' : s.id}
                      </div>
                      <span style={{
                        fontSize: 12, fontWeight: step === s.id ? 700 : 500,
                        color: step >= s.id ? '#6c47ff' : '#94a3b8',
                      }}>{s.label}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div style={{
                        flex: 1, height: 2, marginBottom: 22,
                        background: step > s.id ? '#6c47ff' : '#e2e8f0',
                        transition: 'background .3s',
                      }} />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Step 1 — Basic Info */}
              {step === 1 && (
                <form onSubmit={handleSubmit(onSubmitStep1)}>
                  <div className="section-card">
                    <div style={{ marginBottom: 22 }}>
                      <div className="form-group">
                        <label className="form-label">Course Title *</label>
                        <input
                          {...register('title', { required: 'Course title is required.' })}
                          className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                          placeholder="e.g. Complete React 18 Course for Beginners"
                        />
                        {errors.title && <p className="invalid-feedback">{errors.title.message}</p>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Short Description *</label>
                        <textarea
                          {...register('description', { required: 'Description is required.' })}
                          rows={4}
                          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                          placeholder="A brief description shown in search results and course cards…"
                        />
                        {errors.description && <p className="invalid-feedback">{errors.description.message}</p>}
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

                        <div className="form-group">
                          <label className="form-label">Price ($) *</label>
                          <input
                            {...register('sell_price')}
                            type="number" step="0.01" min="0"
                            className="form-control"
                            placeholder="0 for free"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Cover Image</label>
                        <FilePond
                          acceptedFileTypes={['image/jpeg', 'image/jpg', 'image/png']}
                          credits={false}
                          files={files}
                          onupdatefiles={setFiles}
                          allowMultiple={false}
                          maxFiles={1}
                          name="image"
                          labelIdle='Drag &amp; drop or <span class="filepond--label-action">browse files</span><br><small>PNG, JPG up to 2MB · 1280×720 recommended</small>'
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
                      <Link to="/account/my-courses" className="btn btn-ghost">Cancel</Link>
                      <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? '⏳ Saving…' : 'Continue to Content →'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Step 2 — Content placeholder */}
              {step === 2 && (
                <div className="section-card" style={{ textAlign: 'center', padding: '52px 24px' }}>
                  <div style={{ fontSize: 56, marginBottom: 16 }}>📚</div>
                  <h3 style={{ marginBottom: 10 }}>Course created successfully!</h3>
                  <p style={{ color: '#64748b', marginBottom: 32 }}>
                    Your course has been saved. Now go to the full editor to add chapters, lessons, outcomes and more.
                  </p>
                  <button onClick={goToEdit} className="btn btn-primary btn-lg">
                    Open Full Course Editor →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CreateCourse
