import React, {useState} from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function ForgotPassword(){
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState(null)
  const navigate = useNavigate()

  const submit = async (e) =>{
    e.preventDefault()
    setMsg(null)
    try{
      const res = await axios.post('http://localhost:3000/auth/admin/forgot_password', { email })
      if (res.data.Status) {
        if (res.data.Sent) {
          setMsg('A reset token was sent to your email address. Check inbox and spam.');
        } else {
          // Do not automatically store or display tokens. In development mode, the server may
          // return the token only when DEV_RETURN_TOKEN=true; instruct the developer accordingly.
          if (res.data.token) {
            setMsg('Server returned a token (DEV mode). Copy it from the response or check logs and then open /reset to paste it.');
          } else {
            setMsg('If an account exists, you will receive a password reset email shortly.');
          }
        }
      } else setMsg(res.data.Error || 'Failed')
    }catch(err){ setMsg(err.response?.data?.Error || err.message) }
  }

  return (
    <div className="d-flex justify-content-center mt-4">
      <div className="w-50 p-3 border rounded">
        <h4>Forgot Password</h4>
        {msg && <div className="alert alert-info">{msg}</div>}
        <form onSubmit={submit}>
          <div className="mb-2">
            <label className="form-label">Email</label>
            <input className="form-control" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <button className="btn btn-primary">Request Reset Token</button>
        </form>
      </div>
    </div>
  )
}
