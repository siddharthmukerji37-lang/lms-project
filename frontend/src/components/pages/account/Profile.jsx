import React, { useEffect, useState } from 'react'
import Layout from '../../common/Layout'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import UserSidebar from '../../common/UserSidebar'
import { apiUrl, token } from '../../common/Config'
import Loading from '../../common/Loading'
import toast from 'react-hot-toast'

const Profile = () => {
    const { register, handleSubmit, formState: { errors }, reset,setError } = useForm()
    const [user, setUser] = useState([]);
    const [loading, setLoading] = useState(false);


    const fetchUser = async () => {
        setLoading(true)
        await fetch(`${apiUrl}/fetch-user`, {
            method: 'GET',
            headers: {
                'Content-type': 'application/json',
                'Accept': 'application/json',
                'authorization': `Bearer ${token}`
            },
            
        })
            .then(res => res.json())
            .then(result => {
                setLoading(false)
                if (result.status == 200) {
                    setUser(result.data)
                    reset({
                        name: result.data.name,
                        email: result.data.email
                    })
                } else {
                    console.log("something went wrong");
                }
            })
    }


    const onSubmit = async (data) => {
    
            await fetch(`${apiUrl}/update-user`, {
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
                    if (result.status == 200) {
                        toast.success(result.message)
                        
                    } else {
                        console.log("something went wrong");
                        const errors=result.errors
                        Object.keys(errors).forEach(field =>{
                            setError(field,{message:errors[field][0]})
                        })
                    }
                })

    }

    useEffect(() => {
        fetchUser();
    }, [])

    return (
    
        <Layout>
            <section className='section-4'>
                <div className='container pb-5 pt-3'>
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb">
                            <li className="breadcrumb-item"><Link to="/account">Account</Link></li>
                            <li className="breadcrumb-item active" aria-current="page">Profile</li>
                        </ol>
                    </nav>
                    <div className='row'>
                        <div className='col-md-12 mt-5 mb-3'>
                            <div className='d-flex justify-content-between'>
                                <h2 className='h4 mb-0 pb-0'>Profile</h2>
                            </div>
                        </div>
                        <div className='col-lg-3 account-sidebar'>
                            <UserSidebar />
                        </div>
                        <div className='col-lg-9'>
                            <div className='row'>
                                <div className='col-md-12'>
                                    {
                                        loading && <Loading/>
                                    }
                                    {
                                        !loading && 
                                        <div className="card p-3 border-0 shadow-lg">
                                        <div className="card-body">
                                            <form onSubmit={handleSubmit(onSubmit)} >
                                                <div className="mb-3">
                                                    <label className='form-lebel' htmlFor="">Name</label>
                                                    <input type='text'
                                                        {
                                                        ...register('name', {
                                                            required: 'The Name filed is required .'
                                                        })
                                                        }
                                                        className={`form-control ${errors.name && 'is-invalid'}`}
                                                        placeholder='Name' />
                                                    {
                                                        errors.name && <p className='invalid-feedback'>{errors.name?.message}</p>
                                                    }
                                                </div>

                                                <div className="mb-3">
                                                    <label className='form-lebel' htmlFor="">Email</label>
                                                    <input type='text'
                                                        {
                                                        ...register('email', {
                                                            required: 'The Email filed is required .',
                                                            pattern: {
                                                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                                                message: "Invalid email address"
                                                            }
                                                        })
                                                        }
                                                        className={`form-control ${errors.email && 'is-invalid'}`}
                                                        placeholder='Email' />
                                                    {
                                                        errors.email && <p className='invalid-feedback'>{errors.email?.message}</p>
                                                    }
                                                </div>
                                                <button className='btn btn-primary'>Update</button>
                                            </form>
                                        </div>
                                    </div>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
      
    )
}

export default Profile
