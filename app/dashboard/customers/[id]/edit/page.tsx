"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft, IconHeart } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Customer {
  id: string;
  name: string;
  nameKana: string | null;
  phone: string | null;
  email: string | null;
  birthDate: string | null;
  memo: string | null;
}

export default function EditCustomerPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      const res = await fetch(`/api/customers/${id}`);
      const data = await res.json();
      if (data.customer) {
        setCustomer(data.customer);
      }
    } catch (error) {
      console.error("Failed to fetch customer:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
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
      const res = await fetch(`/api/customers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "更新に失敗しました");
        setIsSaving(false);
        return;
      }

      router.push(`/dashboard/customers/${id}`);
    } catch {
      setError("更新に失敗しました");
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-[#8b7082]">読み込み中...</div>;
  }

  if (!customer) {
    return <div className="text-center py-12 text-[#8b7082]">顧客が見つかりません</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center gap-4">
        <Link href={`/dashboard/customers/${id}`}>
          <Button variant="ghost" size="icon" className="text-[#8b7082] hover:text-[#5c3d4e]">
            <IconArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
          <IconHeart className="w-6 h-6 text-[#ff6b9d]" />
          顧客情報の編集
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
              defaultValue={customer.name}
              required
              disabled={isSaving}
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
              defaultValue={customer.nameKana || ""}
              disabled={isSaving}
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
              defaultValue={customer.phone || ""}
              disabled={isSaving}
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
              defaultValue={customer.email || ""}
              disabled={isSaving}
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
              defaultValue={customer.birthDate ? customer.birthDate.split("T")[0] : ""}
              disabled={isSaving}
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
            defaultValue={customer.memo || ""}
            rows={4}
            disabled={isSaving}
            className="border-[#e8b4c8]"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Link href={`/dashboard/customers/${id}`} className="flex-1">
            <Button type="button" variant="outline" className="w-full border-[#e8b4c8]" disabled={isSaving}>
              キャンセル
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={isSaving}
            className="flex-1 bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:from-[#ff7a9e] hover:to-[#f596b5] text-white font-bold"
          >
            {isSaving ? "保存中..." : "保存する"}
          </Button>
        </div>
      </form>
    </div>
  );
}
