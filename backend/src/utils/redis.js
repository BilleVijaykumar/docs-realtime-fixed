import Redis from 'ioredis';
export const pub = new Redis(process.env.REDIS_URL || 'redis://localhost:6380');
export const sub = new Redis(process.env.REDIS_URL || 'redis://localhost:6380');
pub.on('connect', ()=>console.log('Redis pub connected'));
sub.on('connect', ()=>console.log('Redis sub connected'));
