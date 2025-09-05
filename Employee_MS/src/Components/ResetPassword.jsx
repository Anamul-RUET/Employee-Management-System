import React, {useState} from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function ResetPassword(){
  const [form, setForm] = useState({ token: '', newPassword:'' })
  const [msg, setMsg] = useState(null)
  const navigate = useNavigate()
                                   
  const submit = async (e) =>{
    e.preventDefault()
    setMsg(null)
    try{
      // try admin first, then employee
  let res = await axios.post('http://localhost:3000/auth/admin/reset_password', form)
      if(res.data.Status){ setMsg('Password reset for admin'); setTimeout(()=>navigate('/adminlogin'),800); return }
  res = await axios.post('http://localhost:3000/employee/reset_password', form)
      if(res.data.Status){ setMsg('Password reset for employee'); setTimeout(()=>navigate('/employee_login'),800); return }
      setMsg('Failed to reset password')
    }catch(err){ setMsg(err.response?.data?.Error || err.message) }
  }

  return (
    <div className="d-flex justify-content-center mt-4">
      <div className="w-50 p-3 border rounded">
        <h4>Reset Password</h4>
        {msg && <div className="alert alert-info">{msg}</div>}
        <form onSubmit={submit}>
          <div className="mb-2">
            <label className="form-label">Token</label>
            <input className="form-control" value={form.token} onChange={e=>setForm({...form,token:e.target.value})} />
          </div>
          <div className="mb-2">
            <label className="form-label">New Password</label>
            <input type="password" className="form-control" value={form.newPassword} onChange={e=>setForm({...form,newPassword:e.target.value})} />
          </div>
          <button className="btn btn-primary">Reset Password</button>
        </form>
      </div>
    </div>
  )
}
