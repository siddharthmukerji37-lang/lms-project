// import React, { useEffect, useState } from 'react'
// import { useForm } from 'react-hook-form'
// import toast from 'react-hot-toast'
// import { Link, useParams } from 'react-router-dom'
// import { apiUrl, token } from '../../../common/Config'
// import { MdDragIndicator } from "react-icons/md";
// import { BsPencilSquare } from "react-icons/bs";
// import { FaTrashAlt } from "react-icons/fa";
// import UpdateRequirement from './UpdateRequirement'
// import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

// const ManageRequirement = () => {

//     const [loading, setLoading] = useState(false)
//     const [requirements, setRequirements] = useState([])
//     const [requirementData, setRequirementData] = useState()
//     const { register, handleSubmit, formState: { errors }, reset } = useForm();
//     const params = useParams();

//     const [showRequirement, setShowRequirement] = useState(false);
//     const handleClose = () => setShowRequirement(false);

//     const handleShow = (requirement) => {
//         setShowRequirement(true);
//         setRequirementData(requirement);
//     }

//     const handleDragEnd = (result) => {
//         if (!result.destination) return;

//         const reorderedItems = Array.from(requirements);
//         const [movedItem] = reorderedItems.splice(result.source.index, 1);
//         reorderedItems.splice(result.destination.index, 0, movedItem);

//         setRequirements(reorderedItems);
//         saveOrder(reorderedItems);
//     };

//     const saveOrder = async (updatedRequirement) => {

//         await fetch(`${apiUrl}/sort-requirements`, {
//             method: 'POST',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 'authorization': `Bearer ${token}`
//             },
//             body: JSON.stringify({ requirements: updatedRequirement })

//         })
//             .then(res => res.json())
//             .then(result => {
//                 if (result.status == 200) {
//                     toast.success(result.message)
//                     reset();
//                 } else {
//                     console.log("Something went wrong");

//                 }
//             })

//     }

//     const onSubmit = async (data) => {
//         setLoading(true)
//         const formData = { ...data, course_id: params.id }
//         await fetch(`${apiUrl}/requirements`, {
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
//                 console.log(result);
//                 if (result.status == 200) {
//                     const newRequirement = [...requirements, result.data]
//                     setRequirements(newRequirement)
//                     toast.success(result.message)
//                     reset();
//                 } else {
//                     console.log("Something went worng");

//                 }
//             })


//     }

//     const FetchRequirement = async () => {

//         await fetch(`${apiUrl}/requirements?course_id=${params.id}`, {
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
//                     setRequirements(result.data)
//                 } else {
//                     console.log("Something went worng");

//                 }
//             })
//     }

//     const deleteRequirement = async (id) => {
//         if (confirm("are you sure you want delete")) {

//             await fetch(`${apiUrl}/requirements/${id}`, {
//                 method: 'DELETE',
//                 headers: {
//                     'Content-type': 'application/json',
//                     'Accept': 'application/json',
//                     'authorization': `Bearer ${token}`
//                 }
//             })
//                 .then(res => res.json())
//                 .then(result => {
//                     setLoading(false)
//                     console.log(result);
//                     if (result.status == 200) {
//                         const newRequirement = requirements.filter(requirement => requirement.id != id)
//                         setRequirements(newRequirement)
//                         toast.success(result.message)
//                     } else {
//                         console.log("Something went worng");

//                     }
//                 })
//         }

//     }

//     useEffect(() => {
//         FetchRequirement();
//     }, [])


//     return (
//         <>
//             <div className="card shadow-lg border-0 mt-4">
//                 <div className="card-body p-4">
//                     <div className="d-flex justify-content-between">
//                         <h4 className='h5 mb-3'>Requirement</h4>
//                     </div>
//                     <form className='mb-4' onSubmit={handleSubmit(onSubmit)}>
//                         <div className='mb-3'>
//                             <input
//                                 {
//                                 ...register("requirement", {
//                                     required: "THe requirement field is required"
//                                 })
//                                 }
//                                 type="text"
//                                 className={`form-control ${errors.requirement && 'is-invalid'}`}
//                                 placeholder='requirement' />
//                             {
//                                 errors.requirement && <p className='invalid-feedback'>{errors.requirement.message}</p>
//                             }
//                         </div>
//                         <button className='btn btn-primary'
//                             disabled={loading}
//                         >{loading == false ? 'Save' : 'please wait...'}</button>
//                     </form>

//                     <DragDropContext onDragEnd={handleDragEnd} >
//                         <Droppable droppableId="list">
//                             {(provided) => (
//                                 <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
//                                     {
//                                         requirements.map((requirement, index) => (
//                                             <Draggable key={requirement.id} draggableId={`${requirement.id}`} index={index}>

//                                                 {(provided) => (
//                                                     <div
//                                                         ref={provided.innerRef}
//                                                         {...provided.draggableProps}
//                                                         {...provided.dragHandleProps}
//                                                         className="mt-2 border  bg-white shadow-lg  rounded"
//                                                     >
//                                                         <div className='card-body p-2 d-flex'>
//                                                             <div><MdDragIndicator /></div>
//                                                             <div className='d-flex justify-content-between w-100'>
//                                                                 <div className='ps-2'>{requirement.text}</div>
//                                                                 <div className='d-flex'>
//                                                                     <Link onClick={() => handleShow(requirement)} className='text-primary me-1'><BsPencilSquare /></Link>
//                                                                     <Link onClick={() => { deleteRequirement(requirement.id) }} className='text-danger'><FaTrashAlt /></Link>
//                                                                 </div>
//                                                             </div>
//                                                         </div>

//                                                     </div>
//                                                 )}
//                                             </Draggable>
//                                         ))}
//                                     {provided.placeholder}
//                                 </div>
//                             )}
//                         </Droppable>
//                     </DragDropContext>

//                     {/* {
//                         requirements && requirements.map(requirement => {
//                             return (
//                                 <div key={`requirement-${requirement.id}`} className='card shadow mb-2'>
//                                     <div className='card-body p-2 d-flex'>
//                                         <div><MdDragIndicator /></div>
//                                         <div className='d-flex justify-content-between w-100'>
//                                             <div className='ps-2'>{requirement.text}</div>
//                                             <div className='d-flex'>
//                                                 <Link onClick={() => handleShow(requirement)} className='text-primary me-1'><BsPencilSquare /></Link>
//                                                 <Link onClick={() => { deleteRequirement(requirement.id) }} className='text-danger'><FaTrashAlt /></Link>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             )
//                         })
//                     } */}
//                 </div>
//             </div>

//             <UpdateRequirement
//                 showRequirement={showRequirement}
//                 requirements={requirements}
//                 setRequirements={setRequirements}
//                 requirementData={requirementData}
//                 handleClose={handleClose}
//             />

//         </>
//     )
// }

// export default ManageRequirement


import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import { apiUrl, token } from '../../../common/Config'
import { MdDragIndicator } from 'react-icons/md'
import { BsPencilSquare } from 'react-icons/bs'
import { FaTrashAlt } from 'react-icons/fa'
import UpdateRequirement from './UpdateRequirement'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

const ManageRequirement = () => {
  const [loading, setLoading]               = useState(false)
  const [requirements, setRequirements]     = useState([])
  const [requirementData, setRequirementData] = useState()
  const { register, handleSubmit, formState: { errors }, reset } = useForm()
  const params = useParams()
  const [showRequirement, setShowRequirement] = useState(false)
  const handleClose = () => setShowRequirement(false)
  const handleShow  = (r) => { setShowRequirement(true); setRequirementData(r) }

  const handleDragEnd = (result) => {
    if (!result.destination) return
    const items = Array.from(requirements)
    const [moved] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, moved)
    setRequirements(items)
    saveOrder(items)
  }

  const saveOrder = async (list) => {
    await fetch(`${apiUrl}/sort-requirements`, {
      method: 'POST',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ requirements: list })
    }).then(r => r.json()).then(res => { if (res.status == 200) toast.success(res.message) })
  }

  const onSubmit = async (data) => {
    setLoading(true)
    await fetch(`${apiUrl}/requirements`, {
      method: 'POST',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...data, course_id: params.id })
    }).then(r => r.json()).then(res => {
      setLoading(false)
      if (res.status == 200) { setRequirements([...requirements, res.data]); toast.success(res.message); reset() }
    })
  }

  const FetchRequirement = async () => {
    await fetch(`${apiUrl}/requirements?course_id=${params.id}`, {
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(res => { if (res.status == 200) setRequirements(res.data) })
  }

  const deleteRequirement = async (id) => {
    if (!confirm('Delete this requirement?')) return
    await fetch(`${apiUrl}/requirements/${id}`, {
      method: 'DELETE',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(res => {
      if (res.status == 200) { setRequirements(requirements.filter(r => r.id != id)); toast.success(res.message) }
    })
  }

  useEffect(() => { FetchRequirement() }, [])

  return (
    <>
      <div className="section-card">
        <div className="section-title">📋 Course Requirements</div>
        <p style={{ color: '#64748b', fontSize: 14, marginBottom: 18, marginTop: -8 }}>
          What should students know or have before taking this course?
        </p>

        {/* Add form */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
          <div style={{ flex: 1 }}>
            <input
              {...register('requirement', { required: 'Requirement is required.' })}
              type="text"
              className={`form-control ${errors.requirement ? 'is-invalid' : ''}`}
              placeholder="e.g. Basic knowledge of HTML & CSS"
            />
            {errors.requirement && <p className="invalid-feedback">{errors.requirement.message}</p>}
          </div>
          <button className="btn btn-primary" disabled={loading} style={{ flexShrink: 0 }}>
            {loading ? '⏳' : '+ Add'}
          </button>
        </form>

        {requirements.length === 0 && (
          <div style={{ textAlign: 'center', padding: '28px 0', color: '#94a3b8', fontSize: 14 }}>
            No requirements yet.
          </div>
        )}

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="req-list">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {requirements.map((req, index) => (
                  <Draggable key={req.id} draggableId={`req-${req.id}`} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        style={{
                          ...provided.draggableProps.style,
                          background: snapshot.isDragging ? '#fef3c7' : '#f8fafc',
                          border: `1px solid ${snapshot.isDragging ? '#fcd34d' : '#e2e8f0'}`,
                          borderRadius: 12, padding: '12px 14px',
                          display: 'flex', alignItems: 'center', gap: 10,
                          boxShadow: snapshot.isDragging ? '0 8px 24px rgba(245,158,11,.15)' : 'none',
                        }}
                      >
                        <span {...provided.dragHandleProps} style={{ color: '#cbd5e1', cursor: 'grab', flexShrink: 0, display: 'flex' }}>
                          <MdDragIndicator size={18} />
                        </span>
                        <span style={{
                          width: 22, height: 22, borderRadius: 6, background: '#fef3c7',
                          color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, flexShrink: 0,
                        }}>→</span>
                        <span style={{ flex: 1, fontSize: 14, color: '#334155' }}>{req.text}</span>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button onClick={() => handleShow(req)}
                            style={{ background: '#f0edff', border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', color: '#6c47ff', display: 'flex' }}>
                            <BsPencilSquare size={13} />
                          </button>
                          <button onClick={() => deleteRequirement(req.id)}
                            style={{ background: '#fff1f2', border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', color: '#f43f5e', display: 'flex' }}>
                            <FaTrashAlt size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      <UpdateRequirement
        showRequirement={showRequirement}
        requirements={requirements}
        setRequirements={setRequirements}
        requirementData={requirementData}
        handleClose={handleClose}
      />
    </>
  )
}

export default ManageRequirement
