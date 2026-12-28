import { z } from 'zod';

export const submitRepairOrderInputSchema = z.object({
  submitterId: z.string().trim().min(1),
  building: z.string().trim().min(1),
  room: z.string().trim().min(1),
  description: z.string().trim().min(1),
});

export type SubmitRepairOrderInput = z.infer<typeof submitRepairOrderInputSchema>;

export const cancelRepairOrderInputSchema = z.object({
  studentId: z.string().trim().min(1),
  orderId: z.number().int().positive(),
});

export type CancelRepairOrderInput = z.infer<typeof cancelRepairOrderInputSchema>;

export const grabRepairOrderInputSchema = z.object({
  workerId: z.string().trim().min(1),
  orderId: z.number().int().positive(),
});

export type GrabRepairOrderInput = z.infer<typeof grabRepairOrderInputSchema>;

export const updateRepairOrderStatusInputSchema = z.object({
  workerId: z.string().trim().min(1),
  orderId: z.number().int().positive(),
  nextStatus: z.enum(['pending', 'assigned', 'processing', 'completed']),
});

export type UpdateRepairOrderStatusInput = z.infer<typeof updateRepairOrderStatusInputSchema>;
