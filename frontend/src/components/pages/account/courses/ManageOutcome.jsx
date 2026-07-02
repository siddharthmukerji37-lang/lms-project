// import React, { useEffect, useState } from 'react'
// import { useForm } from 'react-hook-form';
// import toast from 'react-hot-toast';
// import { Link, useParams } from 'react-router-dom';
// import { apiUrl, token } from '../../../common/Config';
// import { MdDragIndicator } from "react-icons/md";
// import { BsPencilSquare } from "react-icons/bs";
// import { FaTrashAlt } from "react-icons/fa";
// import UpdateOutcome from './UpdateOutcome';
// import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

// function ManageOutcome() {
//   const [loading, setLoading] = useState(false)
//   const [outcomes, setOutcomes] = useState([])
//   const [outcomesData, setOutcomesData] = useState()

//   const { register, handleSubmit, formState: { errors }, reset } = useForm();
//   const params = useParams();

//   const [showOutcome, setShowOutcome] = useState(false);
//   const handleClose = () => setShowOutcome(false);

//   const handleShow = (outcome) => {
//     setShowOutcome(true);
//     setOutcomesData(outcome);
//   }

//   const handleDragEnd = (result) => {
//     if (!result.destination) return;

//     const reorderedItems = Array.from(outcomes);
//     const [movedItem] = reorderedItems.splice(result.source.index, 1);
//     reorderedItems.splice(result.destination.index, 0, movedItem);

//     setOutcomes(reorderedItems);
//     saveOrder(reorderedItems);
//   };

//   const saveOrder = async(updatedOutcome) => {

//     await fetch(`${apiUrl}/sort-outcomes`, {
//       method: 'POST',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json',
//         'authorization': `Bearer ${token}`
//       },
//       body: JSON.stringify({outcomes:updatedOutcome})

//     })
//       .then(res => res.json())
//       .then(result => {
//         if (result.status == 200) {
//           toast.success(result.message)
//           reset();
//         } else {
//           console.log("Something went wrong");

//         }
//       })

//   }


//   const onSubmit = async (data) => {
//     setLoading(true)
//     const formData = { ...data, course_id: params.id }

//     await fetch(`${apiUrl}/outcomes`, {
//       method: 'POST',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json',
//         'authorization': `Bearer ${token}`
//       },
//       body: JSON.stringify(formData)

//     })
//       .then(res => res.json())
//       .then(result => {
//         setLoading(false)

//         if (result.status == 200) {
//           const newOutcomes = [...outcomes, result.data]
//           setOutcomes(newOutcomes)
//           toast.success(result.message)
//           reset();
//         } else {
//           console.log("Something went worng");

//         }
//       })
//   }

//   const FetchOutcomes = async () => {

//     await fetch(`${apiUrl}/outcomes?course_id=${params.id}`, {
//       method: 'GET',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json',
//         'authorization': `Bearer ${token}`
//       },
//     })
//       .then(res => res.json())
//       .then(result => {
//         console.log(result);
//         if (result.status == 200) {
//           setOutcomes(result.data)
//         } else {
//           console.log("Something went worng");

//         }
//       })
//   }

//   const deleteOutcome = async (id) => {
//     if (confirm("are you sure you want delete")) {
//       await fetch(`${apiUrl}/outcomes/${id}`, {
//         method: 'DELETE',
//         headers: {
//           'Content-type': 'application/json',
//           'Accept': 'application/json',
//           'authorization': `Bearer ${token}`
//         }
//       })
//         .then(res => res.json())
//         .then(result => {
//           setLoading(false)
//           console.log(result);
//           if (result.status == 200) {
//             const newOutcomes = outcomes.filter(outcome => outcome.id != id)
//             setOutcomes(newOutcomes)
//             toast.success(result.message)
//           } else {
//             console.log("Something went worng");

//           }
//         })
//     }

//   }

//   useEffect(() => {
//     FetchOutcomes()
//   }, [])

//   return (
//     <>
//       <div className="card shadow-lg border-0">
//         <div className="card-body p-4">
//           <div className="d-flex justify-content-between">
//             <h4 className='h5 mb-3'>Outcome</h4>
//           </div>
//           <form className='mb-4' onSubmit={handleSubmit(onSubmit)}>
//             <div className='mb-3'>
//               <input
//                 {
//                 ...register("outcome", {
//                   required: "The outcome field is required"
//                 })
//                 }
//                 type="text"
//                 className={`form-control ${errors.outcome && 'is-invalid'}`}
//                 placeholder='outcome' />
//               {
//                 errors.outcome && <p className='invalid-feedback'>{errors.outcome.message}</p>
//               }
//             </div>
//             <button className='btn btn-primary'
//               disabled={loading}
//             >{loading == false ? 'Save' : 'please wait...'}</button>
//           </form>

//           <DragDropContext onDragEnd={handleDragEnd} >
//             <Droppable droppableId="list">
//               {(provided) => (
//                 <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
//                   {
//                     outcomes.map((outcome, index) => (
//                       <Draggable key={outcome.id} draggableId={`${outcome.id}`} index={index}>

//                         {(provided) => (
//                           <div
//                             ref={provided.innerRef}
//                             {...provided.draggableProps}
//                             {...provided.dragHandleProps}
//                             className="mt-2 border bg-white shadow-lg  rounded"
//                           >

//                             <div className='card-body p-2 d-flex'>
//                               <div><MdDragIndicator /></div>
//                               <div className='d-flex justify-content-between w-100'>
//                                 <div className='ps-2'>{outcome.text}</div>
//                                 <div className='d-flex'>
//                                   <Link onClick={() => handleShow(outcome)} className='text-primary me-1'><BsPencilSquare /></Link>
//                                   <Link onClick={() => { deleteOutcome(outcome.id) }} className='text-danger'><FaTrashAlt /></Link>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>
//                         )}
//                       </Draggable>
//                     ))}
//                   {provided.placeholder}
//                 </div>
//               )}
//             </Droppable>
//           </DragDropContext>
//         </div>
//       </div>

//       <UpdateOutcome
//         outcomesData={outcomesData}
//         showOutcome={showOutcome}
//         handleClose={handleClose}
//         outcomes={outcomes}
//         setOutcomes={setOutcomes}
//       />

//     </>
//   )
// }

// export default ManageOutcome


import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import { apiUrl, token } from '../../../common/Config'
import { MdDragIndicator } from 'react-icons/md'
import { BsPencilSquare } from 'react-icons/bs'
import { FaTrashAlt } from 'react-icons/fa'
import UpdateOutcome from './UpdateOutcome'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

function ManageOutcome() {
  const [loading, setLoading]       = useState(false)
  const [outcomes, setOutcomes]     = useState([])
  const [outcomesData, setOutcomesData] = useState()
  const { register, handleSubmit, formState: { errors }, reset } = useForm()
  const params = useParams()
  const [showOutcome, setShowOutcome] = useState(false)
  const handleClose = () => setShowOutcome(false)
  const handleShow  = (o) => { setShowOutcome(true); setOutcomesData(o) }

  const handleDragEnd = (result) => {
    if (!result.destination) return
    const items = Array.from(outcomes)
    const [moved] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, moved)
    setOutcomes(items)
    saveOrder(items)
  }

  const saveOrder = async (list) => {
    await fetch(`${apiUrl}/sort-outcomes`, {
      method: 'POST',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ outcomes: list })
    }).then(r => r.json()).then(res => { if (res.status == 200) toast.success(res.message) })
  }

  const onSubmit = async (data) => {
    setLoading(true)
    await fetch(`${apiUrl}/outcomes`, {
      method: 'POST',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...data, course_id: params.id })
    }).then(r => r.json()).then(res => {
      setLoading(false)
      if (res.status == 200) { setOutcomes([...outcomes, res.data]); toast.success(res.message); reset() }
    })
  }

  const FetchOutcomes = async () => {
    await fetch(`${apiUrl}/outcomes?course_id=${params.id}`, {
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(res => { if (res.status == 200) setOutcomes(res.data) })
  }

  const deleteOutcome = async (id) => {
    if (!confirm('Delete this outcome?')) return
    await fetch(`${apiUrl}/outcomes/${id}`, {
      method: 'DELETE',
      headers: { 'Content-type': 'application/json', Accept: 'application/json', authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(res => {
      if (res.status == 200) { setOutcomes(outcomes.filter(o => o.id != id)); toast.success(res.message) }
    })
  }

  useEffect(() => { FetchOutcomes() }, [])

  return (
    <>
      <div className="section-card">
        <div className="section-title">✅ Learning Outcomes</div>
        <p style={{ color: '#64748b', fontSize: 14, marginBottom: 18, marginTop: -8 }}>
          What will students be able to do after completing this course?
        </p>

        {/* Add form */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
          <div style={{ flex: 1 }}>
            <input
              {...register('outcome', { required: 'Outcome is required.' })}
              type="text"
              className={`form-control ${errors.outcome ? 'is-invalid' : ''}`}
              placeholder="e.g. Build a full-stack web application from scratch"
            />
            {errors.outcome && <p className="invalid-feedback">{errors.outcome.message}</p>}
          </div>
          <button className="btn btn-primary" disabled={loading} style={{ flexShrink: 0 }}>
            {loading ? '⏳' : '+ Add'}
          </button>
        </form>

        {/* List */}
        {outcomes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '28px 0', color: '#94a3b8', fontSize: 14 }}>
            No outcomes yet. Add what students will learn!
          </div>
        )}

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="outcomes-list">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {outcomes.map((outcome, index) => (
                  <Draggable key={outcome.id} draggableId={`outcome-${outcome.id}`} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        style={{
                          ...provided.draggableProps.style,
                          background: snapshot.isDragging ? '#f0edff' : '#f8fafc',
                          border: `1px solid ${snapshot.isDragging ? '#c4b8ff' : '#e2e8f0'}`,
                          borderRadius: 12, padding: '12px 14px',
                          display: 'flex', alignItems: 'center', gap: 10,
                          boxShadow: snapshot.isDragging ? '0 8px 24px rgba(108,71,255,.15)' : 'none',
                          transition: 'background .15s, border-color .15s',
                        }}
                      >
                        <span {...provided.dragHandleProps} style={{ color: '#cbd5e1', cursor: 'grab', flexShrink: 0, display: 'flex' }}>
                          <MdDragIndicator size={18} />
                        </span>
                        <span style={{
                          width: 22, height: 22, borderRadius: 6, background: '#d1fae5',
                          color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, flexShrink: 0,
                        }}>✓</span>
                        <span style={{ flex: 1, fontSize: 14, color: '#334155' }}>{outcome.text}</span>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button onClick={() => handleShow(outcome)}
                            style={{ background: '#f0edff', border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', color: '#6c47ff', display: 'flex' }}>
                            <BsPencilSquare size={13} />
                          </button>
                          <button onClick={() => deleteOutcome(outcome.id)}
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

      <UpdateOutcome
        outcomesData={outcomesData}
        showOutcome={showOutcome}
        handleClose={handleClose}
        outcomes={outcomes}
        setOutcomes={setOutcomes}
      />
    </>
  )
}

export default ManageOutcome
