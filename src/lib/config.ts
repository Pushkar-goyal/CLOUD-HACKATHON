export const config = {
  targetUtilisation: 0.7, minimumInstances: 1, scaleUpDelayHours: 1, billingHours: 720, monthDays: 30,
  rates: { iaas: { small: { label: 'Small · 2 vCPU / 4 GB', hourly: 4, capacity: 100 }, medium: { label: 'Medium · 4 vCPU / 8 GB', hourly: 8, capacity: 200 }, large: { label: 'Large · 8 vCPU / 16 GB', hourly: 16, capacity: 400 } }, reservedDiscount: 0.4, paas: { hourly: 6, capacity: 150 }, saas: { userMonthly: 150 }, onPrem: { server: 240000, amortisationMonths: 36, monthlyOps: 3000, capacity: 400 }, storagePerGb: 2, transferPerGb: 5 }
} as const;
export const trafficTemplates: Record<string, number[]> = {
  'College ERP':[12,8,5,4,4,8,18,42,68,75,72,65,52,60,74,70,55,38,30,24,20,18,15,12],
  'Food Delivery':[8,5,4,3,4,8,18,25,22,18,20,35,58,72,62,48,56,82,100,92,72,48,28,15],
  'E-commerce':[8,5,4,4,6,12,24,42,58,62,68,72,65,70,78,84,92,100,95,80,62,48,32,18],
  'Banking Application':[18,12,8,6,6,9,18,38,65,78,80,75,70,72,76,78,70,58,48,40,32,28,24,20],
  'Online Learning':[8,5,4,4,6,12,28,62,85,76,70,58,42,48,60,74,86,90,72,55,42,32,20,12],
  'Custom Traffic':Array(24).fill(10)
};

