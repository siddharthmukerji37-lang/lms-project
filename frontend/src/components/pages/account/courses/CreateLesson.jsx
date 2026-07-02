import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useForm } from 'react-hook-form';
import { apiUrl, token } from '../../../common/Config';
import toast from 'react-hot-toast';

const CreateLesson = ({ showLessonModel, handleCloselessonModel, course,chapters,setChapters }) => {
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors }, reset } = useForm({ mode: 'onChange' });

    const onSubmit = async (data) => {
        setLoading(true)
        await fetch(`${apiUrl}/lessons`, {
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
                setLoading(false)
                console.log(result);
                if (result.status == 200) {
                    setChapters({ type: "ADD_LESSON", payload: result.data })
                    toast.success(result.message)
                    reset({
                        chapter: '',
                        lesson: '',
                        status: 1
                    });
                    handleCloselessonModel();
                } else {
                    console.log("Something went worng");

                }
            })
    }

  
    return (
        <>
            <Modal size='lg' show={showLessonModel} onHide={handleCloselessonModel}>
                <form onSubmit={handleSubmit(onSubmit)} >
                    <Modal.Header closeButton>
                        <Modal.Title>Update Lesson</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className='mb-3'>
                            <label htmlFor="" className='form-label'> Chapter</label>

                            <select {
                                ...register('chapter', {
                                    required: "Please select a chapter"
                                })
                            } className={`form-select ${errors.chapter && 'is-invalid'}`}>
                                <option value="">Select a chapter</option>
                                {
                                    chapters && chapters.map(chapter => {
                                        return (
                                            <option key={chapter.id} value={chapter.id}>{chapter.title}</option>
                                        )
                                    })
                                }
                            </select>
                            {
                                errors.chapter && <p className='invalid-feedback'>{errors.chapter.message}</p>
                            }

                        </div>
                        <div className='mb-3'>
                            <label htmlFor="" className='form-label'> Lesson</label>
                            <input
                                {
                                ...register('lesson', {
                                    required: "lesson field is required"
                                })
                                }

                                type="text" className={`form-control ${errors.lesson && 'is-invalid'}`} placeholder='Lesson' />
                            {
                                errors.lesson && <p className='invalid-feedback'>{errors.lesson.message}</p>
                            }
                        </div>
                        <div>
                            <label htmlFor="" className='form-label'> Status</label>
                            <select
                                {...register('status', { required: "status field is required" })}
                                className='form-select'
                                defaultValue="1"
                            >
                                <option value="1">Active</option>
                                <option value="0">Block</option>
                            </select>
                        </div>
                    </Modal.Body>
                    <Modal.Footer>

                        <button className='btn btn-primary'
                            disabled={loading}
                        >{loading == false ? 'Save Changes' : 'please wait...'}</button>
                    </Modal.Footer>

                </form>

            </Modal>
        </>
    )
}

export default CreateLesson
