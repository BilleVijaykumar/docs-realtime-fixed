import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import io from 'socket.io-client'
import { client, authHeader, WS } from '../lib/api'

function useOfflineQueue(key='ops-queue'){
  const push = (op) => {
    const arr = JSON.parse(localStorage.getItem(key) || '[]'); arr.push(op); localStorage.setItem(key, JSON.stringify(arr));
  }
  const popAll = () => {
    const arr = JSON.parse(localStorage.getItem(key) || '[]'); localStorage.removeItem(key); return arr;
  }
  return { push, popAll }
}

export default function DocPage(){
  const { id } = useParams()
  const [content,setContent] = useState(''); const [title,setTitle] = useState(''); const [version,setVersion] = useState(0)
  const [status,setStatus] = useState('connecting...'); const [err,setErr] = useState('')
  const areaRef = useRef(null); const socketRef = useRef(null); const offline = useOfflineQueue('ops-'+id)

  useEffect(()=>{
    let active = true
    async function init(){
      try{
        const meta = await client.get('/docs/'+id, { headers: authHeader() })
        if(!active) return
        setContent(meta.data.content); setVersion(meta.data.version); setTitle(meta.data.title)
      }catch(e){ setErr('Failed to load'); return }
      const token = localStorage.getItem('token')
      const s = io(WS, { auth: { token } })
      socketRef.current = s
      s.on('connect', ()=>{ setStatus('online'); s.emit('join-doc', { docId: id }) })
      s.on('disconnect', ()=> setStatus('offline'))
      s.on('doc-state', ({ content, version, title })=>{ setContent(content); setVersion(version); setTitle(title) })
      s.on('op-applied', ({ op })=>{ applyLocal(op) })
      const queued = offline.popAll()
      for(const q of queued){ submit(q) }
    }
    init()
    return ()=>{ active = false; socketRef.current?.disconnect() }
  }, [id])

  function applyLocal(op){
    if(op.type === 'insert'){
      const before = content.slice(0, op.index)
      const after = content.slice(op.index)
      setContent(before + (op.text||'') + after)
    }else if(op.type === 'delete'){
      const from = Math.max(0, Math.min(op.index, content.length))
      const to = Math.max(from, Math.min(from + (op.count||0), content.length))
      setContent(content.slice(0, from) + content.slice(to))
    }
    setVersion(op.version)
  }

  function submit(op){
    const s = socketRef.current
    if(!s || s.disconnected){
      offline.push({ ...op })
      return
    }
    s.emit('submit-op', { docId: id, op: { ...op, version } }, (ack)=>{
      if(!ack?.ok){
        offline.push({ ...op })
      }
    })
  }

  const onInput = (e) => {
    const el = e.target
    const start = el.selectionStart, end = el.selectionEnd
    const oldText = content
    const newText = el.value
    if(newText.length > oldText.length){
      const idx = start - (newText.length - oldText.length)
      const inserted = newText.slice(idx, start)
      const op = { type:'insert', index: idx, text: inserted }
      setContent(newText); submit(op)
    }else if(newText.length < oldText.length){
      const cnt = oldText.length - newText.length
      const idx = start
      const op = { type:'delete', index: idx, count: cnt }
      setContent(newText); submit(op)
    }else{
      setContent(newText)
    }
  }

  return (
    <div>
      <div className='toolbar'>
        <b>{title}</b>
        <span style={{marginLeft:'auto'}}>Status: {status} • v{version}</span>
      </div>
      {err && <div className='error'>{err}</div>}
      <textarea ref={areaRef} style={{width:'100%', minHeight:'60vh'}} value={content} onChange={onInput} />
      <p style={{opacity:.7}}>Offline editing supported — changes queue locally and sync when connected.</p>
    </div>
  )
}
