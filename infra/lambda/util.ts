import crypto from 'crypto';
export function corsHeaders(origin?: string, allowed?: string){
  const list = (allowed || '').split(',').map(s => s.trim()).filter(Boolean);
  const allow = origin && list.includes(origin) ? origin : '*';
  return {"Access-Control-Allow-Origin": allow,"Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"OPTIONS,POST,GET"};
}
export function validUrl(url: string): boolean {
  try { const u = new URL(url); return ['http:','https:'].includes(u.protocol); } catch { return false; }
}
export function nanoid(n = 7): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const arr = crypto.randomBytes(n);
  return Array.from(arr, b => alphabet[b % alphabet.length]).join('');
}
export function sha256Hex(v: string): string { return crypto.createHash('sha256').update(v).digest('hex'); }
