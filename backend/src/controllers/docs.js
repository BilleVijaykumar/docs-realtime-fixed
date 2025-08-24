import Doc from '../models/Doc.js';
import mongoose from 'mongoose';
export const createDoc = async (req,res)=>{
  const { title } = req.body;
  const doc = await Doc.create({ title: title || 'Untitled', owners: [req.user.id], editors:[req.user.id], viewers:[req.user.id], versions: [{ v: 0, snapshot: '', userId: req.user.id }] });
  res.status(201).json(doc);
};
export const myDocs = async (req,res)=>{
  const userId = new mongoose.Types.ObjectId(req.user.id);
  const docs = await Doc.find({ $or: [ { owners: userId }, { editors: userId }, { viewers: userId } ] }).sort({ updatedAt: -1 });
  res.json(docs.map(d => ({ _id: d._id, title: d.title, updatedAt: d.updatedAt })));
};
export const getDoc = async (req,res)=>{
  const doc = await Doc.findById(req.params.id);
  if(!doc) return res.status(404).json({ error:'Not found' });
  const uid = String(req.user.id);
  if(![...doc.owners, ...doc.editors, ...doc.viewers].map(String).includes(uid)) return res.status(403).json({ error:'Forbidden' });
  res.json({ _id: doc._id, title: doc.title, content: doc.content, version: doc.version, acl: { owners: doc.owners, editors: doc.editors, viewers: doc.viewers } });
};
export const setACL = async (req,res)=>{
  const { owners=[], editors=[], viewers=[] } = req.body;
  const doc = await Doc.findById(req.params.id);
  if(!doc) return res.status(404).json({ error:'Not found' });
  if(String(doc.owners[0]) !== String(req.user.id) && req.user.role!=='admin') return res.status(403).json({ error:'Only owner/admin can change ACL' });
  doc.owners = owners; doc.editors = editors; doc.viewers = viewers; await doc.save();
  res.json({ ok:true });
};
export const rollback = async (req,res)=>{
  const { toVersion } = req.body;
  const doc = await Doc.findById(req.params.id);
  if(!doc) return res.status(404).json({ error:'Not found' });
  if(!doc.editors.map(String).includes(String(req.user.id)) && !doc.owners.map(String).includes(String(req.user.id))) return res.status(403).json({ error:'Forbidden' });
  const ver = doc.versions.find(v => v.v === Number(toVersion));
  if(!ver) return res.status(400).json({ error:'Version not found' });
  doc.content = ver.snapshot; doc.version = ver.v;
  doc.ops = doc.ops.filter(o => o.v <= ver.v);
  await doc.save();
  res.json({ ok:true, version: doc.version, content: doc.content });
};
