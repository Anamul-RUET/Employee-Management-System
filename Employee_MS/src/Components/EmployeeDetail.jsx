import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'


const EmployeeDetail = () => {
    const [employee, setEmployee] = useState({})
    const {id} = useParams()
    const navigate = useNavigate()
    const [admin, setAdmin] = useState({})
    useEffect(() => {
        axios.get('http://localhost:3000/employee/detail/'+id)
        .then(result => {
            setEmployee(result.data[0] || {})
        })
        .catch(err => console.log(err))
    }, [])
    useEffect(() => {
        // fetch current admin profile; verify endpoint returns basic auth payload
        axios.get('http://localhost:3000/verify', { withCredentials: true })
        .then(res => {
            const d = res.data || {};
            setAdmin({
                name: d.name || d.fullName || '',
                email: d.email || '',
                phone: d.phone || '',
                role: d.role || 'admin'
            })
        })
        .catch(err => {
            // ignore silently; admin info is optional here
            console.debug('admin load failed', err?.message)
        })
    }, [])
    const handleLogout = () => {
        axios.get('http://localhost:3000/employee/logout')
        .then(result => {
          if(result.data.Status) {
            localStorage.removeItem("valid")
            navigate('/')
          }
        }).catch(err => console.log(err))
      }
    const adminProfile = () => {
    axios.get('http://localhost:3000/admin/profile', { withCredentials: true })
        .then(res => {
            const d = res.data || {};
            setAdmin({              
                name: d.name || d.fullName || '',
                email: d.email || '',
                phone: d.phone || '',
                role: d.role || 'admin'
            });
        })
        .catch(err => {
            console.debug('Admin load failed:', err?.message);
        });
};

    return (
    <div>
        <div className="p-2 d-flex justify-content-center shadow">
            <h4>Employee Management System</h4>
        </div>
        <div className="container mt-4">
            <div className="row">
                <div className="col-md-8">
                    <div className='card p-3'>
                        <div className='d-flex flex-column align-items-center'>
                            <img src={`http://localhost:3000/Images/`+employee.image} className='emp_det_image rounded-circle mb-3' style={{width:150,height:150,objectFit:'cover'}}/>
                            <h3 className='mb-1'>{employee.name}</h3>
                            <p className='text-muted mb-1'>{employee.email}</p>
                            <p className='mb-1'>Salary: ${employee.salary}</p>
                        </div>
                        <hr />
                        <div>
                            <h5>Details</h5>
                            <p><strong>Address:</strong> {employee.address}</p>
                            <p><strong>Category:</strong> {employee.cat_name}</p>
                        </div>
                        <div className='mt-3'>
                            <button className='btn btn-primary me-2'>Edit</button>
                            <button className='btn btn-danger' onClick={handleLogout}>Logout</button>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className='card p-3'>
                        <h5 className='mb-3'>Admin Info</h5>
                        {admin.email ? (
                            <div>
                                <p><strong>Name:</strong> {admin.name}</p>
                                <p><strong>Email:</strong> {admin.email}</p>
                                <p><strong>Phone:</strong> {admin.phone}</p>
                                <p><strong>Role:</strong> {admin.role}</p>
                                <a href="/dashboard/profile" className='btn btn-sm btn-outline-primary mt-2'>View Profile</a>
                            </div>
                        ) : (
                            <p className='text-muted'>Admin info not available.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}

export default EmployeeDetail