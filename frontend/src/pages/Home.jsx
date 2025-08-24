import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { client, authHeader } from '../lib/api'
export default function Home(){
  const [docs,setDocs] = useState([]); const [title,setTitle] = useState('')
  const [err,setErr] = useState(''); const [msg,setMsg] = useState('')
  const load = async () => {
    try{ const res = await client.get('/docs', { headers: authHeader() }); setDocs(res.data) }catch{ setErr('Login to view your docs') }
  }
  useEffect(()=>{ load() }, [])
  const create = async () => {
    try{ const res = await client.post('/docs', { title }, { headers: authHeader() }); setMsg('Created'); setTitle(''); setDocs([res.data, ...docs]) }catch{ setErr('Failed to create') }
  }
  return (
    <div>
      <h2>Your Documents</h2>
      {err && <div className='error'>{err}</div>}
      {msg && <div className='success'>{msg}</div>}
      <div className='toolbar'>
        <input placeholder='New doc title' value={title} onChange={e=>setTitle(e.target.value)} />
        <button onClick={create}>Create</button>
      </div>
      <ul>
        {docs.map(d => (<li key={d._id}><Link to={'/doc/'+d._id}>{d.title}</Link> — updated {new Date(d.updatedAt).toLocaleString()}</li>))}
      </ul>
    </div>
  )
}
