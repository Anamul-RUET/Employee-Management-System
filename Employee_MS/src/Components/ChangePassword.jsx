import React, {useState} from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function ChangePassword(){
  const [form, setForm] = useState({ email:'', oldPassword:'', newPassword:'' })
  const [msg, setMsg] = useState(null)
  const navigate = useNavigate()

  const submit = async (e) =>{
    e.preventDefault()
    setMsg(null)
    try{
      // try admin change first
      const res = await axios.post('http://localhost:3000/auth/admin/change_password', form)
      if(res.data?.Status){
        setMsg('Password changed successfully (admin)')
        setTimeout(()=>navigate('/dashboard/profile'),1000)
        return
      }
      // if admin change didn't succeed, try employee change
      const res2 = await axios.post('http://localhost:3000/employee/change_password', form)
      if(res2.data?.Status){
        setMsg('Password changed successfully (employee)')
        setTimeout(()=>navigate('/dashboard/profile'),1000)
        return
      }
      setMsg(res.data?.Error || res2.data?.Error || 'Failed to change password')
    } catch(err){
      setMsg(err.response?.data?.Error || err.message)
    }
  }

  return (
    <div className="d-flex justify-content-center mt-4">
      <div className="w-50 p-3 border rounded">
        <h4>Change Password</h4>
        {msg && <div className="alert alert-info">{msg}</div>}
        <form onSubmit={submit}>
          <div className="mb-2">
            <label className="form-label">Email</label>
            <input className="form-control" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
          </div>
          <div className="mb-2">
            <label className="form-label">Current Password</label>
            <input type="password" className="form-control" value={form.oldPassword} onChange={e=>setForm({...form,oldPassword:e.target.value})} />
          </div>
          <div className="mb-2">
            <label className="form-label">New Password</label>
            <input type="password" className="form-control" value={form.newPassword} onChange={e=>setForm({...form,newPassword:e.target.value})} />
          </div>
          <button className="btn btn-primary">Change</button>
        </form>
      </div>
    </div>
  )
}
