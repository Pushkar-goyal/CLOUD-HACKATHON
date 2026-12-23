'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, RotateCcw, Save } from 'lucide-react';
import { config, trafficTemplates } from '@/lib/config';
import { useScenario } from '@/components/scenario-provider';
import { estimate } from '@/lib/engine';

export default function Workload() {
  const { workload, setWorkload } = useScenario();
  const [msg, setMsg] = useState('');
  const router = useRouter();

  function field<K extends keyof typeof workload>(key: K, value: (typeof workload)[K]) {
    setWorkload({ ...workload, [key]: value });
  }

  async function save() {
    setMsg('Saving...');
    try {
      const response = await fetch('/api/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save scenario');
      setMsg('Scenario saved. Opening shareable record...');
      router.push(`/scenario/${data.id}`);
    } catch (error) {
      setMsg(`Save failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[.16em] text-blue-600 mb-2">WORKLOAD DESIGN</p>
        <h1 className="title text-3xl font-extrabold">Configure your workload</h1>
        <p className="text-sm text-slate-500 mt-2">These inputs update recommendations, cost estimates, and scaling simulations.</p>
      </div>
      <section className="card p-6">
        <h2 className="title font-bold mb-5">Application information</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <label><span className="label">Application name</span><input className="input" value={workload.applicationName} onChange={e => field('applicationName', e.target.value)} /></label>
          <label><span className="label">Application type</span><select className="input" value={workload.applicationType} onChange={e => field('applicationType', e.target.value)}>{['College ERP', 'Food Delivery', 'E-commerce', 'Banking Application', 'Online Learning', 'Standard ready-to-use'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label><span className="label">Number of users</span><input type="number" min="0" className="input" value={workload.users} onChange={e => field('users', +e.target.value)} /></label>
          <label><span className="label">Description</span><input className="input" value={workload.description} onChange={e => field('description', e.target.value)} /></label>
        </div>
      </section>
      <section className="card p-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div><h2 className="title font-bold">Hourly traffic curve</h2><p className="text-xs text-slate-400 mt-1">Requests per second, one value for each hour</p></div>
          <select className="input sm:max-w-56" onChange={e => field('traffic', [...trafficTemplates[e.target.value]])} defaultValue="College ERP">{Object.keys(trafficTemplates).map(t => <option key={t}>{t}</option>)}</select>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-5">{workload.traffic.map((value, hour) => <label key={hour}><span className="label">{String(hour).padStart(2, '0')}:00</span><input aria-label={`Requests per second at ${hour}:00`} className="input text-sm" type="number" min="0" value={value} onChange={e => { const traffic = [...workload.traffic]; traffic[hour] = Math.max(0, +e.target.value); field('traffic', traffic); }} /></label>)}</div>
      </section>
      <section className="card p-6">
        <h2 className="title font-bold mb-5">Infrastructure requirements</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <label><span className="label">Storage required (GB)</span><input className="input" min="0" type="number" value={workload.storageGb} onChange={e => field('storageGb', +e.target.value)} /></label>
          <label><span className="label">Monthly data transfer out (GB)</span><input className="input" min="0" type="number" value={workload.transferGb} onChange={e => field('transferGb', +e.target.value)} /></label>
          <label><span className="label">IaaS VM size</span><select className="input" value={workload.iaasSize || 'small'} onChange={e => field('iaasSize', e.target.value as 'small' | 'medium' | 'large')}><option value="small">{config.rates.iaas.small.label} · ₹{config.rates.iaas.small.hourly}/hour</option><option value="medium">{config.rates.iaas.medium.label} · ₹{config.rates.iaas.medium.hourly}/hour</option><option value="large">{config.rates.iaas.large.label} · ₹{config.rates.iaas.large.hourly}/hour</option></select></label>
          {([['osControl', 'OS-level control required'], ['campusOnly', 'Data must remain on campus'], ['sensitive', 'Application handles sensitive data'], ['community', 'Shared community cloud requirement']] as const).map(([key, label]) => <label key={key} className="flex items-center justify-between rounded-xl bg-slate-50 p-4"><span className="text-sm font-semibold">{label}</span><input type="checkbox" checked={workload[key] || false} onChange={e => field(key, e.target.checked)} className="w-4 h-4 accent-blue-600" /></label>)}
        </div>
      </section>
      <div className="flex flex-wrap gap-3 items-center">
        <button className="btn btn-primary" onClick={() => { estimate(workload); router.push('/recommendations'); }}>Review recommendation <ArrowRight size={15} /></button>
        <button className="btn btn-ghost" onClick={save}><Save size={15} /> Save scenario</button>
        <button className="btn btn-ghost" onClick={() => location.reload()}><RotateCcw size={15} /> Reset</button>
        {msg && <span className="text-xs text-emerald-700"><Check size={13} className="inline" /> {msg}</span>}
      </div>
    </div>
  );
}

