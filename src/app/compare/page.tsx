'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { estimate } from '@/lib/engine';
import { AlertCircle, GitCompareArrows, RefreshCw } from 'lucide-react';

type Row = { id: string; application_name: string; workload: any };

export default function Compare() {
  const [rows, setRows] = useState<Row[]>([]);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [pair, setPair] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadScenarios() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/scenarios');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load scenarios.');
      setRows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load scenarios.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadScenarios(); }, []);

  async function compare() {
    setError('');
    setPair(null);
    const response = await fetch(`/api/scenarios/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`);
    const data = await response.json();
    if (!response.ok) setError(data.error || 'Comparison failed.');
    else setPair(data.scenarios);
  }

  return <div className="space-y-6">
    <div><p className="text-xs font-bold tracking-widest text-blue-600 mb-2">SIDE BY SIDE</p><h1 className="title text-3xl font-extrabold">Scenario comparison</h1><p className="text-sm text-slate-500 mt-2">Select two persisted scenarios to compare their results.</p></div>
    <div className="card p-5 flex flex-wrap gap-3 items-center">
      <select className="input max-w-xs" value={a} onChange={e=>setA(e.target.value)} disabled={rows.length<2}><option value="">Choose scenario A</option>{rows.map(row=><option key={row.id} value={row.id}>{row.application_name}</option>)}</select>
      <select className="input max-w-xs" value={b} onChange={e=>setB(e.target.value)} disabled={rows.length<2}><option value="">Choose scenario B</option>{rows.filter(row=>row.id!==a).map(row=><option key={row.id} value={row.id}>{row.application_name}</option>)}</select>
      <button onClick={compare} disabled={!a||!b} className="btn btn-primary"><GitCompareArrows size={15}/> Compare</button>
      <button onClick={()=>void loadScenarios()} className="btn btn-ghost" disabled={loading}><RefreshCw size={14}/> Refresh</button>
    </div>
    {!loading&&error&&<div className="card border-amber-200 bg-amber-50 p-5"><div className="flex gap-3"><AlertCircle size={18} className="text-amber-700 shrink-0"/><div><h2 className="font-bold text-sm">Scenarios could not be loaded</h2><p className="text-sm text-amber-900 mt-1">{error}</p><p className="text-xs text-amber-800 mt-2">Configure Supabase URL and server key, then create scenarios before comparing.</p><Link href="/settings" className="inline-block text-xs font-bold text-blue-700 mt-3">Open setup instructions →</Link></div></div></div>}
    {!loading&&!error&&rows.length===0&&<div className="card p-8 text-center"><h2 className="title font-bold">Save at least two scenarios to compare</h2><p className="text-sm text-slate-500 mt-2">Configure Supabase, then save two workloads from the Workload Configuration page.</p><Link className="btn btn-primary mt-4" href="/workload">Create a workload</Link></div>}
    {pair&&<div className="grid md:grid-cols-2 gap-5">{pair.map(row=>{const result=estimate(row.workload);return <div className="card p-6" key={row.id}><h2 className="title font-bold text-lg">{row.application_name}</h2><p className="text-sm text-slate-500 mt-2">{row.workload.users} users · {Math.max(...row.workload.traffic)} rps peak</p><p className="mt-5 text-sm">{result.recommendation.serviceModel} / {result.recommendation.deploymentModel}</p>{Object.entries(result.costs).map(([name,cost])=><div className="flex justify-between border-t border-slate-100 mt-3 pt-3 text-sm" key={name}><span>{name}</span><b>₹{Math.round(cost.total).toLocaleString('en-IN')}</b></div>)}</div>;})}</div>}
  </div>;
}

