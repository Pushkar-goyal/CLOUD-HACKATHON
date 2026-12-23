export type Workload = { applicationName:string; applicationType:string; users:number; description?:string; traffic:number[]; storageGb:number; transferGb:number; osControl:boolean; campusOnly:boolean; sensitive:boolean; community?:boolean; iaasSize?:'small'|'medium'|'large' };
export type OptionCost = { compute:number; storage:number; transfer:number; total:number };

