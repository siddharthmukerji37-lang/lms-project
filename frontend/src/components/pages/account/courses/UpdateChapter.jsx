import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useForm } from 'react-hook-form';
import { apiUrl, token } from '../../../common/Config';
import toast from 'react-hot-toast';

const UpdateChapter = ({ chapterData,showChapter, handleClose,setChapters }) => {
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors }, reset } = useForm({ mode: 'onChange' });
    
    const onSubmit = async (data) => {
        setLoading(true)
        await fetch(`${apiUrl}/chapters/${chapterData.id}`, {
            method: 'PUT',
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
                     setChapters({ type: "UPDATE_CHAPTER", payload: result.data })
                    toast.success(result.message)
                    // reset();
                } else {
                    console.log("Something went worng");

                }
            })
    }

    useEffect(() => {
        if (chapterData) {
            reset({
                chapter: chapterData.title
            })
        }
    }, [chapterData])

    return (
        <>
            <Modal size='lg' show={showChapter} onHide={handleClose}>
                <form onSubmit={handleSubmit(onSubmit)} >
                    <Modal.Header closeButton>
                        <Modal.Title>Update Chapter</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className='mb-3'>
                            <label htmlFor="" className='form-label'> Chapter</label>
                            <input
                                {
                                ...register('chapter', {
                                    required: "chapter field is required"
                                })
                                }

                                type="text" className={`form-control ${errors.chapter && 'is-invalid'}`} placeholder='Chapter' />
                            {
                                errors.chapter && <p className='invalid-feedback'>{errors.chapter.message}</p>
                            }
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

export default UpdateChapter
