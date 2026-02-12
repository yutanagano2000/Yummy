import { z } from "zod";

export const userUpdateSchema = z.object({
  name: z.string().min(1, "名前を入力してください").optional(),
  salonName: z.string().optional().nullable(),
  monthlyTarget: z.number().min(0, "0以上の数値を入力してください").optional(),
});

export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
