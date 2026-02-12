"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import {
  IconArrowLeft, IconHeart, IconEdit, IconTrash, IconPlus,
  IconPhone, IconMail, IconCake, IconCalendar, IconCoin,
  IconX, IconCheck, IconTag, IconLoader2
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Visit {
  id: string;
  visitDate: string;
  menuName: string;
  amount: number;
  memo: string | null;
}

interface Tag {
  id: string;
  name: string;
  color: string;
}

interface Customer {
  id: string;
  name: string;
  nameKana: string | null;
  phone: string | null;
  email: string | null;
  birthDate: string | null;
  memo: string | null;
  visits: Visit[];
}

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [customerTags, setCustomerTags] = useState<Tag[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [showTagSelector, setShowTagSelector] = useState(false);
  const [newTagName, setNewTagName] = useState("");

  useEffect(() => {
    fetchCustomer();
    fetchTags();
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

  const fetchTags = async () => {
    try {
      const [customerTagsRes, allTagsRes] = await Promise.all([
        fetch(`/api/customers/${id}/tags`),
        fetch("/api/tags"),
      ]);
      if (customerTagsRes.ok) {
        const data = await customerTagsRes.json();
        setCustomerTags(data.tags);
      }
      if (allTagsRes.ok) {
        const data = await allTagsRes.json();
        setAllTags(data.tags);
      }
    } catch (error) {
      console.error("Failed to fetch tags:", error);
    }
  };

  const handleDelete = async () => {
    if (!confirm("この顧客を削除しますか？来店記録もすべて削除されます。")) return;

    try {
      const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard/customers");
      }
    } catch (error) {
      console.error("Failed to delete customer:", error);
    }
  };

  const handleVisitSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      customerId: id,
      visitDate: formData.get("visitDate") as string,
      menuName: formData.get("menuName") as string,
      amount: parseInt(formData.get("amount") as string) || 0,
      memo: formData.get("memo") as string,
    };

    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setShowVisitForm(false);
        fetchCustomer();
      }
    } catch (error) {
      console.error("Failed to create visit:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVisitUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingVisit) return;
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      visitDate: formData.get("visitDate") as string,
      menuName: formData.get("menuName") as string,
      amount: parseInt(formData.get("amount") as string) || 0,
      memo: formData.get("memo") as string || null,
    };

    try {
      const res = await fetch(`/api/visits?id=${editingVisit.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setEditingVisit(null);
        fetchCustomer();
      }
    } catch (error) {
      console.error("Failed to update visit:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVisitDelete = async (visitId: string) => {
    if (!confirm("この来店記録を削除しますか？")) return;

    try {
      const res = await fetch(`/api/visits?id=${visitId}`, { method: "DELETE" });
      if (res.ok) {
        fetchCustomer();
      }
    } catch (error) {
      console.error("Failed to delete visit:", error);
    }
  };

  const handleAddTag = async (tagId: string) => {
    try {
      const res = await fetch(`/api/customers/${id}/tags`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tagId }),
      });
      if (res.ok) {
        fetchTags();
      }
    } catch (error) {
      console.error("Failed to add tag:", error);
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    try {
      const res = await fetch(`/api/customers/${id}/tags?tagId=${tagId}`, { method: "DELETE" });
      if (res.ok) {
        fetchTags();
      }
    } catch (error) {
      console.error("Failed to remove tag:", error);
    }
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;

    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTagName.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setAllTags([...allTags, data.tag]);
        setNewTagName("");
        await handleAddTag(data.tag.id);
      }
    } catch (error) {
      console.error("Failed to create tag:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
      </div>
    );
  }

  if (!customer) {
    return <div className="text-center py-12 text-[#8b7082]">顧客が見つかりません</div>;
  }

  const totalAmount = customer.visits.reduce((sum, v) => sum + v.amount, 0);
  const availableTags = allTags.filter((t) => !customerTags.some((ct) => ct.id === t.id));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/customers">
            <Button variant="ghost" size="icon" className="text-[#8b7082] hover:text-[#5c3d4e]">
              <IconArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#ff8fab] to-[#f8a5c2] flex items-center justify-center text-white font-bold text-xl">
              {customer.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#5c3d4e]">{customer.name}</h1>
              {customer.nameKana && (
                <p className="text-sm text-[#8b7082]">{customer.nameKana}</p>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/customers/${id}/edit`}>
            <Button variant="outline" size="icon" className="border-[#e8b4c8]">
              <IconEdit className="w-4 h-4" />
            </Button>
          </Link>
          <Button variant="outline" size="icon" className="border-red-200 text-red-500 hover:bg-red-50" onClick={handleDelete}>
            <IconTrash className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* タグ */}
      <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-[#5c3d4e] flex items-center gap-2 text-sm">
            <IconTag className="w-4 h-4 text-[#ff6b9d]" />
            タグ
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTagSelector(!showTagSelector)}
            className="text-[#ff6b9d] hover:text-[#5c3d4e] text-xs"
          >
            <IconPlus className="w-3 h-3 mr-1" />
            タグを追加
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {customerTags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold"
              style={{ backgroundColor: tag.color + "30", color: "#5c3d4e" }}
            >
              {tag.name}
              <button
                onClick={() => handleRemoveTag(tag.id)}
                className="hover:text-red-500 transition-colors"
              >
                <IconX className="w-3 h-3" />
              </button>
            </span>
          ))}
          {customerTags.length === 0 && !showTagSelector && (
            <span className="text-xs text-[#8b7082]">タグがありません</span>
          )}
        </div>
        {showTagSelector && (
          <div className="mt-3 p-3 bg-[#fff5f8] rounded-xl">
            <div className="flex flex-wrap gap-2 mb-3">
              {availableTags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => handleAddTag(tag.id)}
                  className="px-3 py-1 rounded-full text-xs font-bold hover:scale-105 transition-transform"
                  style={{ backgroundColor: tag.color + "30", color: "#5c3d4e" }}
                >
                  + {tag.name}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="新しいタグ名"
                className="text-xs border-[#e8b4c8]"
              />
              <Button
                onClick={handleCreateTag}
                disabled={!newTagName.trim()}
                size="sm"
                className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white text-xs"
              >
                作成
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 基本情報 */}
      <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6">
        <h2 className="font-bold text-[#5c3d4e] mb-4 flex items-center gap-2">
          <IconHeart className="w-4 h-4 text-[#ff6b9d]" />
          基本情報
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {customer.phone && (
            <div className="flex items-center gap-2 text-[#5c3d4e]">
              <IconPhone className="w-4 h-4 text-[#8b7082]" />
              {customer.phone}
            </div>
          )}
          {customer.email && (
            <div className="flex items-center gap-2 text-[#5c3d4e]">
              <IconMail className="w-4 h-4 text-[#8b7082]" />
              {customer.email}
            </div>
          )}
          {customer.birthDate && (
            <div className="flex items-center gap-2 text-[#5c3d4e]">
              <IconCake className="w-4 h-4 text-[#8b7082]" />
              {new Date(customer.birthDate).toLocaleDateString("ja-JP")}
            </div>
          )}
        </div>
        {customer.memo && (
          <div className="mt-4 p-3 bg-[#fff5f8] rounded-xl text-sm text-[#5c3d4e]">
            {customer.memo}
          </div>
        )}
      </div>

      {/* サマリー */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4 text-center">
          <div className="text-3xl font-black text-[#5c3d4e]">{customer.visits.length}</div>
          <div className="text-sm text-[#8b7082]">来店回数</div>
        </div>
        <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4 text-center">
          <div className="text-3xl font-black text-[#5c3d4e]">¥{totalAmount.toLocaleString()}</div>
          <div className="text-sm text-[#8b7082]">累計売上</div>
        </div>
      </div>

      {/* 来店履歴 */}
      <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-[#5c3d4e] flex items-center gap-2">
            <IconCalendar className="w-4 h-4 text-[#ff6b9d]" />
            来店履歴
          </h2>
          <Button
            onClick={() => setShowVisitForm(!showVisitForm)}
            className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white font-bold text-sm"
            size="sm"
          >
            <IconPlus className="w-4 h-4 mr-1" />
            来店を記録
          </Button>
        </div>

        {/* 来店登録フォーム */}
        {showVisitForm && (
          <form onSubmit={handleVisitSubmit} className="mb-6 p-4 bg-[#fff5f8] rounded-xl space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-[#5c3d4e] font-bold text-sm">来店日</Label>
                <Input
                  name="visitDate"
                  type="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  required
                  className="border-[#e8b4c8]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[#5c3d4e] font-bold text-sm">メニュー</Label>
                <Input
                  name="menuName"
                  placeholder="カット、カラーなど"
                  required
                  className="border-[#e8b4c8]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[#5c3d4e] font-bold text-sm">金額</Label>
                <Input
                  name="amount"
                  type="number"
                  placeholder="5000"
                  required
                  className="border-[#e8b4c8]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[#5c3d4e] font-bold text-sm">メモ</Label>
                <Input
                  name="memo"
                  placeholder="施術内容のメモ"
                  className="border-[#e8b4c8]"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowVisitForm(false)}>
                キャンセル
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white"
              >
                {isSubmitting ? "保存中..." : "保存"}
              </Button>
            </div>
          </form>
        )}

        {/* 来店リスト */}
        {customer.visits.length === 0 ? (
          <p className="text-center text-[#8b7082] py-8">まだ来店記録がありません</p>
        ) : (
          <div className="space-y-3">
            {customer.visits.map((visit) => (
              <div key={visit.id}>
                {editingVisit?.id === visit.id ? (
                  <form onSubmit={handleVisitUpdate} className="p-4 bg-[#fff5f8] rounded-xl space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label className="text-[#5c3d4e] font-bold text-sm">来店日</Label>
                        <Input
                          name="visitDate"
                          type="date"
                          defaultValue={visit.visitDate.split("T")[0]}
                          required
                          className="border-[#e8b4c8]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[#5c3d4e] font-bold text-sm">メニュー</Label>
                        <Input
                          name="menuName"
                          defaultValue={visit.menuName}
                          required
                          className="border-[#e8b4c8]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[#5c3d4e] font-bold text-sm">金額</Label>
                        <Input
                          name="amount"
                          type="number"
                          defaultValue={visit.amount}
                          required
                          className="border-[#e8b4c8]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[#5c3d4e] font-bold text-sm">メモ</Label>
                        <Input
                          name="memo"
                          defaultValue={visit.memo || ""}
                          className="border-[#e8b4c8]"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button type="button" variant="outline" size="sm" onClick={() => setEditingVisit(null)}>
                        キャンセル
                      </Button>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={isSubmitting}
                        className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white"
                      >
                        {isSubmitting ? "更新中..." : "更新"}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between p-3 border-b border-[#fce4ec] last:border-0 group">
                    <div>
                      <div className="font-bold text-[#5c3d4e]">{visit.menuName}</div>
                      <div className="text-xs text-[#8b7082]">
                        {new Date(visit.visitDate).toLocaleDateString("ja-JP")}
                        {visit.memo && ` - ${visit.memo}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-[#5c3d4e] font-bold">
                        <IconCoin className="w-4 h-4 text-[#ffb347]" />
                        ¥{visit.amount.toLocaleString()}
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-[#8b7082] hover:text-[#5c3d4e]"
                          onClick={() => setEditingVisit(visit)}
                        >
                          <IconEdit className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-[#8b7082] hover:text-red-500"
                          onClick={() => handleVisitDelete(visit.id)}
                        >
                          <IconTrash className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
