'use client';

import { FormEvent, useEffect, useState } from 'react';

type DemoUser = { email:string; name:string; at:number };
const KEY='aurvezly.session.v1';
export default function LoginClient(){
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [show,setShow]=useState(false);
  useEffect(()=>{try{const u=JSON.parse(localStorage.getItem(KEY)||'null') as DemoUser|null;if(u&&Date.now()-u.at<43200000)window.location.replace('/dashboard/')}catch{}},[]);
  const enter=(address:string)=>{const user={email:address,name:address.split('@')[0]||'AurVeZly',at:Date.now()};localStorage.setItem(KEY,JSON.stringify(user));window.location.assign('/dashboard/')};
  const submit=(e:FormEvent)=>{e.preventDefault();setError('');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setError('Masukkan format email yang benar.');return}if(password.length<8){setError('Password demo minimal 8 karakter.');return}enter(email)};
  return <main className="auth-screen"><div className="ambient" aria-hidden="true"><span className="a1"/><span className="a2"/></div><a className="brand auth-brand" href="/">AurVeZly<span>Cloud</span></a><section className="glass auth-card"><h1>Masuk ke akun</h1><p>Kelola layanan, tagihan, dan API key dari satu tempat.</p><form onSubmit={submit}><label>Email<input autoComplete="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com" required/></label><label>Password<div className="password-wrap"><input autoComplete="current-password" type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 8 karakter" required/><button type="button" onClick={()=>setShow(!show)} aria-label={show?'Sembunyikan password':'Tampilkan password'}>{show?'Sembunyikan':'Lihat'}</button></div></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="button blue-button full" type="submit">Masuk</button></form><div className="auth-or"><span>atau</span></div><button className="button glass-button full" onClick={()=>enter('demo@aurvezly.cloud')}>Masuk dengan akun demo</button><div className="auth-bottom"><a href="/">Kembali ke halaman utama</a><span>Demo frontend · akun tidak diverifikasi</span></div></section><p className="auth-disclaimer">Belum terhubung ke autentikasi atau database produksi.</p></main>;
}
