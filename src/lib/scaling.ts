import { config } from './config';
export function requiredInstances(rps:number, capacity:number) { return Math.max(config.minimumInstances,Math.ceil(rps/(capacity*config.targetUtilisation))); }
export function simulate(traffic:number[], capacity:number, hourlyRate:number) {
  const required=traffic.map(v=>requiredInstances(v,capacity)); let available:number=config.minimumInstances;
  const hours=traffic.map((demand,h)=>{const actual=available; const need=required[h]; const breached=demand>actual*capacity*config.targetUtilisation; available=need; return {hour:h,demand,required:need,actual,fixed:Math.max(...required),breached,breachReason:breached?`Demand ${demand} rps exceeds available target capacity ${actual*capacity*config.targetUtilisation} rps; scale-up takes one hour.`:null};});
  const peak=Math.max(...required), instanceHours=hours.reduce((s,x)=>s+x.actual,0), fixedHours=peak*24, scaleCost=instanceHours*hourlyRate, fixedCost=fixedHours*hourlyRate;
  return {hours,peak,totalInstancesNeeded:required.reduce((s,x)=>s+x,0),instanceHours,fixedInstanceHours:fixedHours,wastePercent:fixedHours?Math.max(0,(fixedHours-instanceHours)/fixedHours*100):0,scalingCost:scaleCost,fixedCost,saved:fixedCost-scaleCost,breaches:hours.filter(x=>x.breached).map(x=>({hour:x.hour,reason:x.breachReason}))};
}

