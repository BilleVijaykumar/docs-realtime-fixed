import { connectDB } from '../src/utils/mongo.js';
import User from '../src/models/User.js';
import Doc from '../src/models/Doc.js';
import bcrypt from 'bcryptjs';
async function run(){
  await connectDB();
  await User.deleteMany({});
  await Doc.deleteMany({});
  const pass = await bcrypt.hash('password', 10);
  const admin = await User.create({ name:'Admin', email:'admin@example.com', passwordHash: pass, role:'admin' });
  const user = await User.create({ name:'Alice', email:'alice@example.com', passwordHash: pass, role:'user' });
  const doc = await Doc.create({ title: 'Welcome', content: 'Hello, world!', owners:[admin._id], editors:[admin._id, user._id], viewers:[user._id], version: 1, versions: [{ v: 1, snapshot: 'Hello, world!', userId: admin._id }] });
  console.log('Seeded users and doc', admin.email, user.email, doc.title);
  process.exit(0);
}
run().catch(e=>{ console.error(e); process.exit(1); });
