"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileWindow } from "@/components/ui/file-window";
import { IconUser, IconBuilding, IconTarget, IconLoader2, IconCheck, IconHeart } from "@tabler/icons-react";
import { userUpdateSchema, type UserUpdateInput } from "@/lib/validations/user";

interface UserData {
  id: string;
  email: string;
  name: string;
  salonName: string | null;
  monthlyTarget: number;
  createdAt: string;
}

export default function SettingsPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UserUpdateInput>({
    resolver: zodResolver(userUpdateSchema),
  });

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/users");
        if (!res.ok) throw new Error("ユーザー情報の取得に失敗しました");
        const data = await res.json();
        setUser(data.user);
        reset({
          name: data.user.name,
          salonName: data.user.salonName || "",
          monthlyTarget: data.user.monthlyTarget,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "エラーが発生しました");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [reset]);

  const onSubmit = async (data: UserUpdateInput) => {
    setSaving(true);
    setSuccess(false);
    setError(null);

    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "更新に失敗しました");
      }

      const updatedData = await res.json();
      setUser(updatedData.user);
      reset({
        name: updatedData.user.name,
        salonName: updatedData.user.salonName || "",
        monthlyTarget: updatedData.user.monthlyTarget,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <FileWindow title="SETTINGS" className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-center h-64">
          <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
        </div>
      </FileWindow>
    );
  }

  if (error && !user) {
    return (
      <FileWindow title="SETTINGS" className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-[#5c3d4e] font-bold mb-2">エラーが発生しました</p>
            <p className="text-sm text-[#8b7082]">{error}</p>
          </div>
        </div>
      </FileWindow>
    );
  }

  return (
    <FileWindow title="SETTINGS" className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
              <IconHeart className="w-6 h-6 text-[#ff6b9d]" />
              設定
            </h1>
            <p className="text-sm text-[#8b7082] mt-1">アカウント情報とサロン設定を管理できます</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* プロフィール情報 */}
            <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6">
              <h2 className="text-lg font-bold text-[#5c3d4e] mb-4 flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
                  <IconUser className="w-5 h-5 text-white" />
                </div>
                プロフィール情報
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#5c3d4e] mb-1">
                    メールアドレス
                  </label>
                  <input
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#e8b4c8] bg-[#f5f5f5] text-[#8b7082] cursor-not-allowed"
                  />
                  <p className="text-xs text-[#8b7082] mt-1">メールアドレスは変更できません</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#5c3d4e] mb-1">
                    お名前 <span className="text-[#ff6b9d]">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    className={`w-full px-4 py-3 rounded-xl border-2 ${
                      errors.name ? "border-red-400" : "border-[#e8b4c8]"
                    } focus:border-[#ff8fab] focus:outline-none transition-colors`}
                    placeholder="山田 花子"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* サロン情報 */}
            <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6">
              <h2 className="text-lg font-bold text-[#5c3d4e] mb-4 flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
                  <IconBuilding className="w-5 h-5 text-white" />
                </div>
                サロン情報
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#5c3d4e] mb-1">
                    サロン名
                  </label>
                  <input
                    type="text"
                    {...register("salonName")}
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#e8b4c8] focus:border-[#ff8fab] focus:outline-none transition-colors"
                    placeholder="Yummy Hair Salon"
                  />
                </div>
              </div>
            </div>

            {/* 目標設定 */}
            <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6">
              <h2 className="text-lg font-bold text-[#5c3d4e] mb-4 flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
                  <IconTarget className="w-5 h-5 text-white" />
                </div>
                売上目標
              </h2>

              <div>
                <label className="block text-sm font-bold text-[#5c3d4e] mb-1">
                  月間売上目標
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8b7082] font-bold">
                    ¥
                  </span>
                  <input
                    type="number"
                    {...register("monthlyTarget", { valueAsNumber: true })}
                    className={`w-full pl-8 pr-4 py-3 rounded-xl border-2 ${
                      errors.monthlyTarget ? "border-red-400" : "border-[#e8b4c8]"
                    } focus:border-[#ff8fab] focus:outline-none transition-colors`}
                    placeholder="2000000"
                    min="0"
                    step="10000"
                  />
                </div>
                {errors.monthlyTarget && (
                  <p className="text-xs text-red-500 mt-1">{errors.monthlyTarget.message}</p>
                )}
                <p className="text-xs text-[#8b7082] mt-1">
                  ダッシュボードの売上進捗に反映されます
                </p>
              </div>
            </div>

            {/* エラーメッセージ */}
            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* 成功メッセージ */}
            {success && (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-2">
                <IconCheck className="w-5 h-5 text-green-600" />
                <p className="text-sm text-green-600">設定を保存しました</p>
              </div>
            )}

            {/* 保存ボタン */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!isDirty || saving}
                className={`px-8 py-3 rounded-xl font-bold text-white transition-all ${
                  isDirty && !saving
                    ? "bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:shadow-lg hover:scale-105"
                    : "bg-[#d4a5b9] cursor-not-allowed"
                } flex items-center gap-2`}
              >
                {saving ? (
                  <>
                    <IconLoader2 className="w-5 h-5 animate-spin" />
                    保存中...
                  </>
                ) : (
                  <>
                    <IconCheck className="w-5 h-5" />
                    変更を保存
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </FileWindow>
  );
}
