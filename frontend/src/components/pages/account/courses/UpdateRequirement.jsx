import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useForm } from 'react-hook-form';
import { apiUrl, token } from '../../../common/Config';
import toast from 'react-hot-toast';


const UpdateRequirement = ({handleClose,requirementData,setRequirements,requirements,showRequirement}) => {
     const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors }, reset } = useForm({mode: 'onChange' });

    const onSubmit = async (data) => {
        setLoading(true)
        await fetch(`${apiUrl}/requirements/${requirementData.id}`, {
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
                    const updatedRequirement=requirements.map(requirement=> requirement.id == result.data.id ? 
                        {...requirement,text:result.data.text}:requirement)
                        
                    setRequirements(updatedRequirement)
                    toast.success(result.message)
                    
                } else {
                    console.log("Something went worng");

                }
            })
    }

    useEffect(() => {
        if (requirementData) {
            reset({
                requirement: requirementData.text
            })
        }
    }, [requirementData]);

    return (
        <>
            <Modal size='lg' show={showRequirement} onHide={handleClose}>
                <form onSubmit={handleSubmit(onSubmit)} >
                    <Modal.Header closeButton>
                        <Modal.Title>Update Requirement</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className='mb-3'>
                            <label htmlFor="" className='form-label'>Requirement</label>
                            <input
                                {
                                ...register('requirement', {
                                    required: "requirement field is required"
                                })
                                }
                                type="text" 
                                className={`form-control ${errors.requirement && 'is-invalid'}`} 
                                placeholder='requirement' 
                                />
                            {
                                errors.requirement && <p className='invalid-feedback'>{errors.requirement.message}</p>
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

export default UpdateRequirement
