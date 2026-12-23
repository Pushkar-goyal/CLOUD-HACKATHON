import { z } from 'zod';
export const workloadSchema=z.object({applicationName:z.string().trim().min(1).max(120),applicationType:z.string().trim().min(1).max(80),users:z.number().int().min(0).max(10000000),description:z.string().max(2000).optional(),traffic:z.array(z.number().min(0).max(10000000)).length(24),storageGb:z.number().min(0).max(100000000),transferGb:z.number().min(0).max(100000000),osControl:z.boolean(),campusOnly:z.boolean(),sensitive:z.boolean(),community:z.boolean().optional(),iaasSize:z.enum(['small','medium','large']).optional()});

