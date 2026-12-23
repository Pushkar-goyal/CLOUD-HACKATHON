import { config } from './config'; import { requiredInstances, simulate } from './scaling'; import type { Workload } from './types';
const money=(n:number)=>Math.round((n+Number.EPSILON)*100)/100;
export function calculateCosts(w:Workload) {
 const peak=Math.max(...w.traffic), size=config.rates.iaas[w.iaasSize||'small'], iaasInstances=requiredInstances(peak,size.capacity), storage=money(w.storageGb*config.rates.storagePerGb), transfer=money(w.transferGb*config.rates.transferPerGb);
 const paasSim=simulate(w.traffic,config.rates.paas.capacity,config.rates.paas.hourly), paasInstances=paasSim.instanceHours;
 const options={ 'On-demand IaaS':{compute:money(size.hourly*iaasInstances*config.billingHours)}, 'Reserved IaaS':{compute:money(size.hourly*iaasInstances*config.billingHours*(1-config.rates.reservedDiscount))}, PaaS:{compute:money(config.rates.paas.hourly*paasInstances)}, SaaS:{compute:money(w.users*config.rates.saas.userMonthly)}, 'On-premise':{compute:money(config.rates.onPrem.server/config.rates.onPrem.amortisationMonths+config.rates.onPrem.monthlyOps)}};
 const costs=Object.fromEntries(Object.entries(options).map(([k,v])=>[k,{compute:v.compute,storage,transfer,total:money(v.compute+storage+transfer)}]));
 const sorted=Object.entries(costs).sort((a,b)=>a[1].total-b[1].total);
 const iaasHourlyNeed=w.traffic.map(rps=>requiredInstances(rps,size.capacity)),mixedPlans=Array.from({length:iaasInstances},(_,i)=>{const reserved=i+1,onDemandInstanceHours=iaasHourlyNeed.reduce((sum,need)=>sum+Math.max(0,need-reserved),0);return{reservedInstances:reserved,onDemandInstanceHours,compute:money(reserved*size.hourly*config.billingHours*(1-config.rates.reservedDiscount)+onDemandInstanceHours*size.hourly)}}).sort((a,b)=>a.compute-b.compute),bestMix=mixedPlans[0];
 return {costs,cheapest:sorted[0][0],mostExpensive:sorted.at(-1)![0],difference:money(sorted.at(-1)![1].total-sorted[0][1].total),savingsPercent:sorted.at(-1)![1].total?money((sorted.at(-1)![1].total-sorted[0][1].total)/sorted.at(-1)![1].total*100):0,peak,iaasInstances,scaling:paasSim,mixed:{...bestMix,total:money(bestMix.compute+storage+transfer)}};
}

