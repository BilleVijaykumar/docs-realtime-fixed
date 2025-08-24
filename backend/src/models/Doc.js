import mongoose from 'mongoose';
const VersionSchema = new mongoose.Schema({
  v: Number, snapshot: String, at: { type: Date, default: Date.now }, userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { _id: false });
const OpSchema = new mongoose.Schema({
  v: Number, op: Object, userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, at: { type: Date, default: Date.now }
}, { _id: false });
const DocSchema = new mongoose.Schema({
  title: { type: String, default: 'Untitled' },
  content: { type: String, default: '' },
  version: { type: Number, default: 0 },
  owners: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  editors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  viewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  ops: [OpSchema],
  versions: [VersionSchema]
}, { timestamps: true });
export default mongoose.model('Doc', DocSchema);
