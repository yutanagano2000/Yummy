"use client";

import { useState, useEffect } from "react";
import {
  IconPlus, IconCut, IconEdit, IconTrash, IconLoader2, IconClock, IconCurrencyYen,
  IconGripVertical, IconCheck, IconX
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Menu {
  id: string;
  name: string;
  price: number;
  duration: number;
  description: string | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
}

export default function MenusPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    price: 0,
    duration: 60,
    description: "",
    isActive: true,
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/menus");
      const data = await res.json();
      if (data.menus) {
        setMenus(data.menus);
      }
    } catch (error) {
      console.error("Failed to fetch menus:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      price: 0,
      duration: 60,
      description: "",
      isActive: true,
    });
    setEditingMenu(null);
    setShowForm(false);
  };

  const handleEdit = (menu: Menu) => {
    setFormData({
      name: menu.name,
      price: menu.price,
      duration: menu.duration,
      description: menu.description || "",
      isActive: menu.isActive,
    });
    setEditingMenu(menu);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const url = editingMenu
        ? `/api/menus/${editingMenu.id}`
        : "/api/menus";
      const method = editingMenu ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        resetForm();
        fetchMenus();
      } else {
        const data = await res.json();
        alert(data.error || "保存に失敗しました");
      }
    } catch (error) {
      console.error("Failed to save menu:", error);
      alert("保存に失敗しました");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("このメニューを削除しますか？")) return;

    try {
      const res = await fetch(`/api/menus/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchMenus();
      } else {
        const data = await res.json();
        alert(data.error || "削除に失敗しました");
      }
    } catch (error) {
      console.error("Failed to delete menu:", error);
      alert("削除に失敗しました");
    }
  };

  const toggleActive = async (menu: Menu) => {
    try {
      const res = await fetch(`/api/menus/${menu.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !menu.isActive }),
      });

      if (res.ok) {
        fetchMenus();
      }
    } catch (error) {
      console.error("Failed to toggle menu:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
          <IconCut className="w-6 h-6 text-[#ff6b9d]" />
          メニュー管理
        </h1>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:from-[#ff7a9e] hover:to-[#f596b5] text-white font-bold"
        >
          <IconPlus className="w-4 h-4 mr-1" />
          新規メニュー
        </Button>
      </div>

      {/* 新規/編集フォーム */}
      {showForm && (
        <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6">
          <h2 className="text-lg font-bold text-[#5c3d4e] mb-4">
            {editingMenu ? "メニュー編集" : "新規メニュー"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                  メニュー名 <span className="text-red-400">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="カット、カラー など"
                  className="border-[#e8b4c8]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                  <IconCurrencyYen className="w-4 h-4 inline" />
                  価格（税込）
                </label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, price: parseInt(e.target.value) || 0 }))
                  }
                  min={0}
                  className="border-[#e8b4c8]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                  <IconClock className="w-4 h-4 inline" />
                  所要時間（分）
                </label>
                <Input
                  type="number"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, duration: parseInt(e.target.value) || 60 }))
                  }
                  min={1}
                  className="border-[#e8b4c8]"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="block text-sm font-bold text-[#5c3d4e]">
                  有効
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))
                  }
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    formData.isActive ? "bg-[#ff8fab]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      formData.isActive ? "left-7" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                説明
              </label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="メニューの詳細説明"
                className="border-[#e8b4c8] min-h-[80px]"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="border-[#e8b4c8]"
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white font-bold"
              >
                {isSaving ? (
                  <IconLoader2 className="w-4 h-4 mr-1 animate-spin" />
                ) : (
                  <IconCheck className="w-4 h-4 mr-1" />
                )}
                {editingMenu ? "更新" : "作成"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* メニューリスト */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
        </div>
      ) : menus.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#fce4ec] mb-4">
            <IconCut className="w-8 h-8 text-[#ff6b9d]" />
          </div>
          <p className="text-[#8b7082] mb-4">メニューがまだ登録されていません</p>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white font-bold"
          >
            <IconPlus className="w-4 h-4 mr-1" />
            最初のメニューを登録
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {menus.map((menu) => (
            <div
              key={menu.id}
              className={`bg-white rounded-2xl border-2 p-4 transition-all ${
                menu.isActive
                  ? "border-[#e8b4c8] hover:shadow-md hover:border-[#f8a5c2]"
                  : "border-gray-200 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-[#c9b5be] cursor-grab">
                    <IconGripVertical className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-[#5c3d4e]">{menu.name}</h3>
                      {!menu.isActive && (
                        <span className="px-2 py-0.5 text-xs font-bold bg-gray-100 text-gray-500 rounded-full">
                          非表示
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-[#8b7082]">
                      <span className="flex items-center gap-1">
                        <IconCurrencyYen className="w-4 h-4" />
                        {menu.price.toLocaleString()}円
                      </span>
                      <span className="flex items-center gap-1">
                        <IconClock className="w-4 h-4" />
                        {menu.duration}分
                      </span>
                    </div>
                    {menu.description && (
                      <p className="text-sm text-[#8b7082] mt-1">{menu.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActive(menu)}
                    className={`p-2 rounded-lg transition-colors ${
                      menu.isActive
                        ? "hover:bg-gray-100"
                        : "hover:bg-green-50"
                    }`}
                    title={menu.isActive ? "非表示にする" : "表示する"}
                  >
                    {menu.isActive ? (
                      <IconX className="w-5 h-5 text-gray-400" />
                    ) : (
                      <IconCheck className="w-5 h-5 text-green-500" />
                    )}
                  </button>
                  <button
                    onClick={() => handleEdit(menu)}
                    className="p-2 hover:bg-[#fff0f5] rounded-lg transition-colors"
                  >
                    <IconEdit className="w-5 h-5 text-[#8b7082]" />
                  </button>
                  <button
                    onClick={() => handleDelete(menu.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <IconTrash className="w-5 h-5 text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
