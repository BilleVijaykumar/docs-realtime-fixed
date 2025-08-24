import Doc from '../models/Doc.js';
import { pub, sub } from '../utils/redis.js';
import { applyOperation, rebase } from './ot.js';
import jwt from 'jsonwebtoken';

const CHANNEL = 'docops';

export const attachCollab = (io) => {
  sub.subscribe(CHANNEL);
  sub.on('message', async (_ch, message) => {
    const { docId, op, userId } = JSON.parse(message);
    io.to(`doc:${docId}`).emit('op-applied', { op, userId });
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if(!token) return next(new Error('unauthorized'));
      socket.user = jwt.verify(token, process.env.JWT_SECRET || 'dev');
      next();
    } catch(e){ next(new Error('unauthorized')); }
  });

  io.on('connection', (socket) => {
    socket.on('join-doc', async ({ docId }) => {
      const doc = await Doc.findById(docId);
      if(!doc) return socket.emit('error', 'not-found');
      const uid = String(socket.user.id);
      if(![...doc.owners, ...doc.editors, ...doc.viewers].map(String).includes(uid)) return socket.emit('error', 'forbidden');
      socket.join(`doc:${docId}`);
      socket.emit('doc-state', { content: doc.content, version: doc.version, title: doc.title });
    });

    socket.on('submit-op', async ({ docId, op }, ack) => {
      try{
        const doc = await Doc.findById(docId);
        if(!doc) return ack?.({ error: 'not-found' });
        const uid = String(socket.user.id);
        const canEdit = [...doc.owners, ...doc.editors].map(String).includes(uid);
        if(!canEdit) return ack?.({ error: 'forbidden' });

        const since = doc.ops.filter(o => o.v >= op.version);
        const rebased = rebase(op, since);
        const newContent = applyOperation(doc.content, rebased);

        doc.content = newContent;
        doc.version += 1;
        doc.ops.push({ v: doc.version, op: rebased, userId: socket.user.id });
        if(doc.version % 20 === 0){
          doc.versions.push({ v: doc.version, snapshot: doc.content, userId: socket.user.id });
          if(doc.versions.length > 50){ doc.versions = doc.versions.slice(-50); }
        }
        await doc.save();
        pub.publish(CHANNEL, JSON.stringify({ docId, op: { ...rebased, version: doc.version }, userId: socket.user.id }));
        ack?.({ ok:true, version: doc.version });
      }catch(e){
        console.error(e);
        ack?.({ error:'server-error' });
      }
    });
  });
};
