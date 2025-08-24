import React, { useState } from 'react'
import { client } from '../lib/api'
export default function Login(){
  const [email,setEmail] = useState(''); const [password,setPassword] = useState(''); const [name,setName] = useState('')
  const [isLogin,setIsLogin] = useState(true); const [msg,setMsg] = useState(''); const [err,setErr] = useState('')
  const submit = async (e)=>{
    e.preventDefault(); setErr(''); setMsg('')
    try{
      if(isLogin){
        const res = await client.post('/auth/login', { email, password })
        localStorage.setItem('token', res.data.token); setMsg('Logged in')
      }else{
        await client.post('/auth/register', { name, email, password }); setMsg('Registered, now login'); setIsLogin(true)
      }
    }catch(e){ setErr(e?.response?.data?.error || 'Failed') }
  }
  return (
    <div style={{maxWidth:420}}>
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      {err && <div className='error'>{err}</div>}
      {msg && <div className='success'>{msg}</div>}
      <form onSubmit={submit} className='card'>
        {!isLogin && (<div><label>Name</label><input value={name} onChange={e=>setName(e.target.value)} /></div>)}
        <div><label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} /></div>
        <div><label>Password</label><input type='password' value={password} onChange={e=>setPassword(e.target.value)} /></div>
        <div style={{display:'flex', gap:'.5rem'}}>
          <button type='submit'>{isLogin ? 'Login' : 'Register'}</button>
          <button type='button' onClick={()=>setIsLogin(v=>!v)}>{isLogin ? 'Need an account?' : 'Have an account?'}</button>
        </div>
      </form>
    </div>
  )
}
