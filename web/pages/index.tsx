import { useEffect, useState } from 'react';

type CreateResp = { code: string; shortUrl: string; whatsappShareUrl: string; expiresAtIso?: string | null; requireId: boolean; };
const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3333';

export default function Home(){
  const [targetUrl, setTargetUrl] = useState('https://www.example.com/big/page?id=123');
  const [expiresAtIso, setExpiresAtIso] = useState('');
  const [requireId, setRequireId] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [out, setOut] = useState<CreateResp|null>(null);
  const [history, setHistory] = useState<CreateResp[]>(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem('tiny-history') || '[]'); } catch { return []; }
  });
  useEffect(() => { localStorage.setItem('tiny-history', JSON.stringify(history)); }, [history]);

  async function createLink(){
    const r = await fetch(`${API}/v1/links`, {
      method: 'POST', headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ targetUrl, expiresAtIso: expiresAtIso || undefined, requireId: requireId || undefined, identifier: requireId ? identifier : undefined })
    });
    const data = await r.json();
    if (r.ok){ setOut(data); setHistory(prev => [data, ...prev].slice(0, 50)); } else { alert(data.error || 'Failed'); }
  }

  return (
    <main style={{maxWidth: 900, margin:'24px auto', fontFamily:'Inter, system-ui, sans-serif'}}>
      <h1>Tiny URL for WhatsApp</h1>
      <p>Create a tiny link with optional expiry and optional identifier validation. Share in WhatsApp directly.</p>
      <section style={{display:'grid', gap:10, border:'1px solid #eee', padding:12, borderRadius:8}}>
        <label>Target URL<input style={{width:'100%'}} value={targetUrl} onChange={e=>setTargetUrl(e.target.value)} /></label>
        <label>Expiry (ISO, optional)<input placeholder="2025-12-31T23:59:59Z" value={expiresAtIso} onChange={e=>setExpiresAtIso(e.target.value)} style={{width:'100%'}} /></label>
        <label style={{display:'flex', gap:8, alignItems:'center'}}><input type="checkbox" checked={requireId} onChange={e=>setRequireId(e.target.checked)} />Require identifier to open</label>
        {requireId && (<label>Identifier<input style={{width:'100%'}} value={identifier} onChange={e=>setIdentifier(e.target.value)} /></label>)}
        <div style={{display:'flex', gap:12}}>
          <button onClick={createLink}>Create tiny link</button>
          <button onClick={()=>{ setTargetUrl(''); setExpiresAtIso(''); setIdentifier(''); setRequireId(false); }}>Reset</button>
        </div>
      </section>
      {out && (<section style={{marginTop:16, border:'1px solid #eee', padding:12, borderRadius:8}}>
        <h2>Created</h2>
        <p><strong>Short URL:</strong> <a href={out.shortUrl} target="_blank" rel="noreferrer">{out.shortUrl}</a></p>
        <p><strong>WhatsApp:</strong> <a href={out.whatsappShareUrl} target="_blank" rel="noreferrer">Share</a></p>
        {out.expiresAtIso && <p><strong>Expires:</strong> {out.expiresAtIso}</p>}
        {out.requireId && <p><strong>Validation:</strong> Requires identifier via <code>?id=your-value</code> when opening.</p>}
      </section>)}
      <section style={{marginTop:24}}>
        <h2>History</h2>
        <div style={{display:'grid', gap:8}}>
          {history.map((h,i)=>(<div key={i} style={{border:'1px solid #f0f0f0', borderRadius:6, padding:8}}>
            <div style={{display:'flex', justifyContent:'space-between', gap:8}}>
              <div style={{overflow:'hidden', textOverflow:'ellipsis'}}><a href={h.shortUrl} target="_blank" rel="noreferrer">{h.shortUrl}</a></div>
              <a href={h.whatsappShareUrl} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
            {h.expiresAtIso && <small>Expires: {h.expiresAtIso}</small>}{h.requireId && <small> • Requires ?id=...</small>}
          </div>))}
        </div>
      </section>
    </main>
  );
}
