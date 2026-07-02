import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useForm } from 'react-hook-form';
import { apiUrl, token } from '../../../common/Config';
import toast from 'react-hot-toast';

const UpdateOutcome = ({ showOutcome, handleClose, outcomes, setOutcomes, outcomesData }) => {
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors }, reset } = useForm({mode: 'onChange' });

    const onSubmit = async (data) => {
        setLoading(true)
        await fetch(`${apiUrl}/outcomes/${outcomesData.id}`, {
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
                    const updatedOutcome=outcomes.map(outcome=> outcome.id == result.data.id ? 
                        {...outcome,text:result.data.text}:outcome)
                        
                    setOutcomes(updatedOutcome)
                    toast.success(result.message)
                    // reset();
                } else {
                    console.log("Something went worng");

                }
            })
    }

    useEffect(() => {
        if (outcomesData) {
            reset({
                outcome: outcomesData.text
            })
        }
    }, [outcomesData]);

    return (
        <>
            <Modal size='lg' show={showOutcome} onHide={handleClose}>
                <form onSubmit={handleSubmit(onSubmit)} >
                    <Modal.Header closeButton>
                        <Modal.Title>Update Outcome</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className='mb-3'>
                            <label htmlFor="" className='form-label'> Title</label>
                            <input
                                {
                                ...register('outcome', {
                                    required: "outcome field is required"
                                })
                                }

                                type="text" className={`form-control ${errors.outcome && 'is-invalid'}`} placeholder='Outcome' />
                            {
                                errors.outcome && <p className='invalid-feedback'>{errors.outcome.message}</p>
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

export default UpdateOutcome
