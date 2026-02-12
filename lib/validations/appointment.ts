import { z } from "zod";

export const appointmentSchema = z.object({
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  startTime: z.string().min(1, "開始時間は必須です"),
  endTime: z.string().optional(),
  menuName: z.string().min(1, "メニュー名は必須です"),
  memo: z.string().optional(),
  status: z.enum(["scheduled", "completed", "cancelled"]).default("scheduled"),
}).refine(
  (data) => data.customerId || data.customerName,
  { message: "顧客または顧客名のいずれかが必要です" }
);

export const appointmentUpdateSchema = z.object({
  customerId: z.string().optional().nullable(),
  customerName: z.string().optional().nullable(),
  startTime: z.string().optional(),
  endTime: z.string().optional().nullable(),
  menuName: z.string().optional(),
  memo: z.string().optional().nullable(),
  status: z.enum(["scheduled", "completed", "cancelled"]).optional(),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;
