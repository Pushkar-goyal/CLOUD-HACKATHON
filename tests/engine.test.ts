import { describe,it,expect } from 'vitest';
import { calculateCosts } from '../src/lib/cost-calculator';
import { requiredInstances,simulate } from '../src/lib/scaling';
import { recommend } from '../src/lib/recommendation';
import type { Workload } from '../src/lib/types';
const w=(o:Partial<Workload>={}):Workload=>({applicationName:'Test',applicationType:'College ERP',users:10,traffic:Array(24).fill(0),storageGb:10,transferGb:20,osControl:false,campusOnly:false,sensitive:false,...o});
describe('CloudWise cost engine',()=>{
 it('calculates storage and transfer',()=>{const c=calculateCosts(w());expect(c.costs['On-demand IaaS'].storage).toBe(20);expect(c.costs['On-demand IaaS'].transfer).toBe(100)});
 it('applies the 40% reserved discount',()=>{const c=calculateCosts(w());expect(c.costs['Reserved IaaS'].compute).toBe(c.costs['On-demand IaaS'].compute*.6)});
 it('calculates PaaS, SaaS and on-prem compute',()=>{const c=calculateCosts(w({users:12}));expect(c.costs.PaaS.compute).toBe(144);expect(c.costs.SaaS.compute).toBe(1800);expect(c.costs['On-premise'].compute).toBe(9666.67)});
});
describe('scaling model',()=>{
 it('uses 70 percent capacity with a one instance minimum',()=>{expect(requiredInstances(0,100)).toBe(1);expect(requiredInstances(70,100)).toBe(1);expect(requiredInstances(71,100)).toBe(2)});
 it('delays scale up by one hour and reports breaches',()=>{const s=simulate([10,200,200],100,6);expect(s.hours.map(x=>x.actual)).toEqual([1,1,3]);expect(s.breaches.map(x=>x.hour)).toEqual([1])});
 it('handles high and falling traffic',()=>{const s=simulate([1000,10],100,6);expect(s.hours[0].required).toBe(15);expect(s.hours[1].actual).toBe(15);expect(s.hours[1].required).toBe(1)});
});
describe('recommendation rules',()=>{it('selects IaaS for OS control and Private for campus data',()=>{const r=recommend(w({osControl:true,campusOnly:true}));expect(r.serviceModel).toBe('IaaS');expect(r.deploymentModel).toBe('Private Cloud')});it('selects SaaS for a standard ready app',()=>expect(recommend(w({applicationType:'Standard ready-to-use'})).serviceModel).toBe('SaaS'))});

