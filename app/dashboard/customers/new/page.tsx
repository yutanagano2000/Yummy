"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft, IconHeart } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function NewCustomerPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      nameKana: formData.get("nameKana") as string,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string,
      birthDate: formData.get("birthDate") as string,
      memo: formData.get("memo") as string,
    };

    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "登録に失敗しました");
        setIsLoading(false);
        return;
      }

      router.push(`/dashboard/customers/${result.customer.id}`);
    } catch {
      setError("登録に失敗しました");
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/customers">
          <Button variant="ghost" size="icon" className="text-[#8b7082] hover:text-[#5c3d4e]">
            <IconArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
          <IconHeart className="w-6 h-6 text-[#ff6b9d]" />
          新規顧客登録
        </h1>
      </div>

      {/* フォーム */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6 space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {error}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-[#5c3d4e] font-bold">
              お名前 <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              name="name"
              placeholder="山田 花子"
              required
              disabled={isLoading}
              className="border-[#e8b4c8]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nameKana" className="text-[#5c3d4e] font-bold">
              フリガナ
            </Label>
            <Input
              id="nameKana"
              name="nameKana"
              placeholder="ヤマダ ハナコ"
              disabled={isLoading}
              className="border-[#e8b4c8]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-[#5c3d4e] font-bold">
              電話番号
            </Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="090-1234-5678"
              disabled={isLoading}
              className="border-[#e8b4c8]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-[#5c3d4e] font-bold">
              メールアドレス
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="example@email.com"
              disabled={isLoading}
              className="border-[#e8b4c8]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="birthDate" className="text-[#5c3d4e] font-bold">
              生年月日
            </Label>
            <Input
              id="birthDate"
              name="birthDate"
              type="date"
              disabled={isLoading}
              className="border-[#e8b4c8]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="memo" className="text-[#5c3d4e] font-bold">
            メモ
          </Label>
          <Textarea
            id="memo"
            name="memo"
            placeholder="お客様の特記事項、好みなど..."
            rows={4}
            disabled={isLoading}
            className="border-[#e8b4c8]"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Link href="/dashboard/customers" className="flex-1">
            <Button type="button" variant="outline" className="w-full border-[#e8b4c8]" disabled={isLoading}>
              キャンセル
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:from-[#ff7a9e] hover:to-[#f596b5] text-white font-bold"
          >
            {isLoading ? "登録中..." : "登録する"}
          </Button>
        </div>
      </form>
    </div>
  );
}
