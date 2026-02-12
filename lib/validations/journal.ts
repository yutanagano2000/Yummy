import { z } from "zod";

export const journalSchema = z.object({
  content: z.string().min(1, "内容を入力してください"),
  type: z.enum(["text", "voice"]).optional().default("text"),
});

export type JournalInput = z.infer<typeof journalSchema>;
