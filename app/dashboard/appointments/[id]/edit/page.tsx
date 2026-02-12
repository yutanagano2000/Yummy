"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  IconCalendarEvent, IconArrowLeft, IconLoader2, IconUser, IconClock
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Customer {
  id: string;
  name: string;
  nameKana: string | null;
}

interface Menu {
  id: string;
  name: string;
  price: number;
  duration: number;
}

interface Appointment {
  id: string;
  customerId: string | null;
  customerName: string | null;
  startTime: string;
  endTime: string | null;
  menuName: string;
  memo: string | null;
  status: "scheduled" | "completed" | "cancelled";
}

export default function EditAppointmentPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);

  const [formData, setFormData] = useState({
    customerId: "",
    customerName: "",
    date: "",
    startTime: "",
    endTime: "",
    menuName: "",
    memo: "",
    status: "scheduled" as "scheduled" | "completed" | "cancelled",
  });

  const [useExistingCustomer, setUseExistingCustomer] = useState(true);

  useEffect(() => {
    fetchAppointment();
    fetchCustomers();
    fetchMenus();
  }, [id]);

  const fetchAppointment = async () => {
    try {
      const res = await fetch(`/api/appointments/${id}`);
      const data = await res.json();
      if (data.appointment) {
        const apt = data.appointment as Appointment;
        const startDate = new Date(apt.startTime);
        const endDate = apt.endTime ? new Date(apt.endTime) : null;

        setFormData({
          customerId: apt.customerId || "",
          customerName: apt.customerName || "",
          date: startDate.toISOString().split("T")[0],
          startTime: `${String(startDate.getHours()).padStart(2, "0")}:${String(startDate.getMinutes()).padStart(2, "0")}`,
          endTime: endDate
            ? `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}`
            : "",
          menuName: apt.menuName,
          memo: apt.memo || "",
          status: apt.status,
        });

        setUseExistingCustomer(!!apt.customerId);
      }
    } catch (error) {
      console.error("Failed to fetch appointment:", error);
    } finally {
      setIsFetching(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch("/api/customers?limit=100");
      const data = await res.json();
      if (data.customers) {
        setCustomers(data.customers);
      }
    } catch (error) {
      console.error("Failed to fetch customers:", error);
    }
  };

  const fetchMenus = async () => {
    try {
      const res = await fetch("/api/menus?activeOnly=true");
      const data = await res.json();
      if (data.menus) {
        setMenus(data.menus);
      }
    } catch (error) {
      console.error("Failed to fetch menus:", error);
    }
  };

  const handleMenuSelect = (menuName: string) => {
    const menu = menus.find((m) => m.name === menuName);
    if (menu && formData.startTime) {
      const [hours, minutes] = formData.startTime.split(":").map(Number);
      const startDate = new Date();
      startDate.setHours(hours, minutes, 0, 0);
      const endDate = new Date(startDate.getTime() + menu.duration * 60000);
      const endTime = `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}`;

      setFormData((prev) => ({
        ...prev,
        menuName,
        endTime,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        menuName,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const startDateTime = `${formData.date}T${formData.startTime}:00`;
      const endDateTime = formData.endTime
        ? `${formData.date}T${formData.endTime}:00`
        : null;

      const payload = {
        customerId: useExistingCustomer ? formData.customerId || null : null,
        customerName: !useExistingCustomer ? formData.customerName || null : null,
        startTime: startDateTime,
        endTime: endDateTime,
        menuName: formData.menuName,
        memo: formData.memo || null,
        status: formData.status,
      };

      const res = await fetch(`/api/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push("/dashboard/appointments");
      } else {
        const data = await res.json();
        alert(data.error || "予約の更新に失敗しました");
      }
    } catch (error) {
      console.error("Failed to update appointment:", error);
      alert("予約の更新に失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/appointments">
          <button className="p-2 hover:bg-[#fff0f5] rounded-xl transition-colors">
            <IconArrowLeft className="w-5 h-5 text-[#5c3d4e]" />
          </button>
        </Link>
        <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
          <IconCalendarEvent className="w-6 h-6 text-[#ff6b9d]" />
          予約編集
        </h1>
      </div>

      {/* フォーム */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-6 space-y-6">
          {/* ステータス */}
          <div>
            <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
              ステータス
            </label>
            <div className="flex gap-2">
              {[
                { value: "scheduled", label: "予約中", color: "blue" },
                { value: "completed", label: "完了", color: "green" },
                { value: "cancelled", label: "キャンセル", color: "gray" },
              ].map((status) => (
                <button
                  key={status.value}
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      status: status.value as typeof prev.status,
                    }))
                  }
                  className={`px-4 py-2 rounded-xl font-bold transition-all ${
                    formData.status === status.value
                      ? status.color === "blue"
                        ? "bg-blue-500 text-white"
                        : status.color === "green"
                        ? "bg-green-500 text-white"
                        : "bg-gray-500 text-white"
                      : "bg-[#f5f5f5] text-[#8b7082]"
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </div>

          {/* 顧客選択 */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setUseExistingCustomer(true)}
                className={`px-4 py-2 rounded-xl font-bold transition-all ${
                  useExistingCustomer
                    ? "bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white"
                    : "bg-[#f5f5f5] text-[#8b7082]"
                }`}
              >
                <IconUser className="w-4 h-4 inline mr-1" />
                登録顧客から選択
              </button>
              <button
                type="button"
                onClick={() => setUseExistingCustomer(false)}
                className={`px-4 py-2 rounded-xl font-bold transition-all ${
                  !useExistingCustomer
                    ? "bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white"
                    : "bg-[#f5f5f5] text-[#8b7082]"
                }`}
              >
                新規顧客名を入力
              </button>
            </div>

            {useExistingCustomer ? (
              <div>
                <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                  顧客を選択
                </label>
                <select
                  value={formData.customerId}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, customerId: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#e8b4c8] focus:border-[#f8a5c2] focus:outline-none transition-colors"
                >
                  <option value="">選択してください</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                      {customer.nameKana && ` (${customer.nameKana})`}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                  顧客名
                </label>
                <Input
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  placeholder="顧客名を入力"
                  className="border-[#e8b4c8]"
                />
              </div>
            )}
          </div>

          {/* 日時 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                日付
              </label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, date: e.target.value }))
                }
                className="border-[#e8b4c8]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                開始時間
              </label>
              <Input
                type="time"
                value={formData.startTime}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, startTime: e.target.value }))
                }
                className="border-[#e8b4c8]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
                終了時間
              </label>
              <Input
                type="time"
                value={formData.endTime}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, endTime: e.target.value }))
                }
                className="border-[#e8b4c8]"
              />
            </div>
          </div>

          {/* メニュー */}
          <div>
            <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
              <IconClock className="w-4 h-4 inline mr-1" />
              メニュー
            </label>
            {menus.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {menus.map((menu) => (
                  <button
                    key={menu.id}
                    type="button"
                    onClick={() => handleMenuSelect(menu.name)}
                    className={`px-3 py-2 rounded-xl text-sm font-bold transition-all ${
                      formData.menuName === menu.name
                        ? "bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white"
                        : "bg-[#fff0f5] text-[#5c3d4e] hover:bg-[#fce4ec]"
                    }`}
                  >
                    {menu.name}
                    <span className="block text-xs opacity-75">
                      ¥{menu.price.toLocaleString()} / {menu.duration}分
                    </span>
                  </button>
                ))}
              </div>
            )}
            <Input
              value={formData.menuName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, menuName: e.target.value }))
              }
              placeholder="メニュー名を入力"
              className="border-[#e8b4c8]"
              required
            />
          </div>

          {/* メモ */}
          <div>
            <label className="block text-sm font-bold text-[#5c3d4e] mb-2">
              メモ
            </label>
            <Textarea
              value={formData.memo}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, memo: e.target.value }))
              }
              placeholder="予約に関するメモ"
              className="border-[#e8b4c8] min-h-[100px]"
            />
          </div>
        </div>

        {/* 送信ボタン */}
        <div className="flex justify-end gap-3">
          <Link href="/dashboard/appointments">
            <Button type="button" variant="outline" className="border-[#e8b4c8]">
              キャンセル
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:from-[#ff7a9e] hover:to-[#f596b5] text-white font-bold"
          >
            {isLoading ? (
              <IconLoader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <IconCalendarEvent className="w-4 h-4 mr-1" />
            )}
            更新
          </Button>
        </div>
      </form>
    </div>
  );
}
