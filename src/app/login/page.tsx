'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getBrowserSupabase } from '@/lib/supabase-browser';
import { Cloud, LoaderCircle, LogOut, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const client = getBrowserSupabase();
      client.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
      const { data } = client.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)));
      return () => data.subscription.unsubscribe();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Supabase Auth is not configured.');
    }
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setBusy(true);
    try {
      const client = getBrowserSupabase();
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push('/');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try { await getBrowserSupabase().auth.signOut(); setMessage('Signed out.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Sign out failed.'); }
  }

  return <div className="max-w-md mx-auto pt-8">
    <section className="card p-7 md:p-8">
      <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center"><Cloud size={22}/></div>
      <p className="text-xs font-bold tracking-widest text-blue-600 mt-6">EVALUATOR ACCESS</p>
      <h1 className="title text-2xl font-extrabold mt-2">Sign in to CloudWise</h1>
      <p className="text-sm text-slate-500 mt-2">Use the evaluator-only account created in Supabase Auth.</p>
      {signedIn ? <div className="mt-6"><div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"><ShieldCheck size={17} className="inline mr-2"/>You are signed in.</div><button className="btn btn-ghost mt-4" onClick={signOut}><LogOut size={15}/> Sign out</button></div> : <form onSubmit={signIn} className="space-y-4 mt-6">
        <label className="block"><span className="label">Evaluator email</span><input className="input" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label className="block"><span className="label">Password</span><input className="input" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <button className="btn btn-primary w-full" disabled={busy}>{busy&&<LoaderCircle size={15} className="animate-spin"/>}Sign in</button>
      </form>}
      {message&&<p role="status" className="text-xs text-amber-700 bg-amber-50 rounded-lg p-3 mt-4">{message}</p>}
      <p className="text-[11px] leading-relaxed text-slate-400 mt-5">Create a dedicated evaluator user in Supabase Auth. Do not put its password in source code or the public repository.</p>
    </section>
  </div>;
}

