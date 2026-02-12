"use client";

import { useEffect, useState } from "react";
import { FileWindow } from "@/components/ui/file-window";
import {
  IconChartBar,
  IconUsers,
  IconCoin,
  IconRepeat,
  IconLoader2,
  IconTrendingUp,
  IconHeart,
  IconReceipt,
  IconCut,
  IconArrowUp,
  IconArrowDown,
} from "@tabler/icons-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

interface AnalyticsData {
  monthlySales: { month: string; amount: number }[];
  decileAnalysis: { decile: number; customerCount: number; totalAmount: number }[];
  repeatRate: number;
  customerStats: { total: number; newThisMonth: number };
  totalSales: number;
  averageSpend: number;
  totalVisits: number;
}

interface SalesReportData {
  salesData: { date: string; amount: number; count: number }[];
  menuAnalysis: { menuName: string; count: number; totalAmount: number; averageAmount: number }[];
  summary: {
    totalAmount: number;
    totalCount: number;
    averageAmount: number;
    growthRate: number;
  };
}

function formatCurrency(amount: number): string {
  if (amount >= 10000) {
    return `¥${(amount / 10000).toFixed(1)}万`;
  }
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(amount);
}

function StatCard({
  title,
  value,
  subValue,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  subValue?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-bold text-[#8b7082] mb-1">{title}</p>
          <p className="text-2xl font-black text-[#5c3d4e]">{value}</p>
          {subValue && <p className="text-xs text-[#8b7082] mt-1">{subValue}</p>}
        </div>
        <div className={`p-2 rounded-xl ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

const DECILE_COLORS = [
  "#ff6b9d",
  "#ff7aa8",
  "#ff8ab3",
  "#ff99be",
  "#ffa8c9",
  "#ffb7d4",
  "#ffc6df",
  "#ffd5ea",
  "#ffe4f5",
  "#fff3ff",
];

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [salesReport, setSalesReport] = useState<SalesReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("monthly");
  const [salesLoading, setSalesLoading] = useState(false);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/analytics");
        if (!res.ok) throw new Error("データの取得に失敗しました");
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "エラーが発生しました");
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  useEffect(() => {
    async function fetchSalesReport() {
      setSalesLoading(true);
      try {
        const res = await fetch(`/api/analytics/sales?period=${period}`);
        if (res.ok) {
          const json = await res.json();
          setSalesReport(json);
        }
      } catch (err) {
        console.error("Failed to fetch sales report:", err);
      } finally {
        setSalesLoading(false);
      }
    }

    fetchSalesReport();
  }, [period]);

  if (loading) {
    return (
      <FileWindow title="ANALYTICS" className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-center h-64">
          <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
        </div>
      </FileWindow>
    );
  }

  if (error || !data) {
    return (
      <FileWindow title="ANALYTICS" className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-[#5c3d4e] font-bold mb-2">データを読み込めませんでした</p>
            <p className="text-sm text-[#8b7082]">{error}</p>
          </div>
        </div>
      </FileWindow>
    );
  }

  return (
    <FileWindow title="ANALYTICS" className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 overflow-y-auto">
        {/* ヘッダー */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
            <IconHeart className="w-6 h-6 text-[#ff6b9d]" />
            分析ダッシュボード
          </h1>
          <p className="text-sm text-[#8b7082] mt-1">サロンのパフォーマンスを確認できます</p>
        </div>

        {/* 統計カード */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="総売上"
            value={formatCurrency(data.totalSales)}
            icon={IconCoin}
            color="bg-gradient-to-br from-[#ffd700] to-[#ffb347]"
          />
          <StatCard
            title="顧客数"
            value={data.customerStats.total}
            subValue={`今月 +${data.customerStats.newThisMonth}`}
            icon={IconUsers}
            color="bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]"
          />
          <StatCard
            title="リピート率"
            value={`${data.repeatRate}%`}
            icon={IconRepeat}
            color="bg-gradient-to-br from-[#a5d6a7] to-[#81c784]"
          />
          <StatCard
            title="平均客単価"
            value={formatCurrency(data.averageSpend)}
            subValue={`来店 ${data.totalVisits}回`}
            icon={IconReceipt}
            color="bg-gradient-to-br from-[#90caf9] to-[#64b5f6]"
          />
        </div>

        {/* 売上推移グラフ */}
        <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
              <IconTrendingUp className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-bold text-[#5c3d4e]">売上推移（過去12ヶ月）</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8b4c8" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: "#8b7082" }}
                  axisLine={{ stroke: "#e8b4c8" }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#8b7082" }}
                  axisLine={{ stroke: "#e8b4c8" }}
                  tickFormatter={(value) => formatCurrency(value)}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(value as number), "売上"]}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "2px solid #e8b4c8",
                    borderRadius: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#ff8fab"
                  strokeWidth={3}
                  dot={{ fill: "#ff8fab", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: "#ff6b9d" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* デシル分析 */}
        <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
              <IconChartBar className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-bold text-[#5c3d4e]">デシル分析</h2>
          </div>
          <p className="text-xs text-[#8b7082] mb-4">
            顧客を売上順に10等分し、各グループの貢献度を分析します
          </p>
          {data.decileAnalysis.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.decileAnalysis}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8b4c8" />
                  <XAxis
                    dataKey="decile"
                    tick={{ fontSize: 12, fill: "#8b7082" }}
                    axisLine={{ stroke: "#e8b4c8" }}
                    tickFormatter={(value) => `D${value}`}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#8b7082" }}
                    axisLine={{ stroke: "#e8b4c8" }}
                    tickFormatter={(value) => formatCurrency(value)}
                  />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "totalAmount") return [formatCurrency(value as number), "売上"];
                      return [value, "顧客数"];
                    }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "2px solid #e8b4c8",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="totalAmount" radius={[4, 4, 0, 0]}>
                    {data.decileAnalysis.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={DECILE_COLORS[index]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-center">
              <div>
                <p className="text-sm text-[#8b7082]">データがまだありません</p>
                <p className="text-xs text-[#c9a5b8] mt-1">顧客と来店記録を追加してください</p>
              </div>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {data.decileAnalysis.slice(0, 3).map((d) => (
              <div
                key={d.decile}
                className="px-3 py-1 rounded-full text-xs font-bold"
                style={{ backgroundColor: DECILE_COLORS[d.decile - 1], color: "#5c3d4e" }}
              >
                D{d.decile}: {d.customerCount}人 / {formatCurrency(d.totalAmount)}
              </div>
            ))}
          </div>
        </div>

        {/* 詳細売上レポート */}
        <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
                <IconCoin className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-bold text-[#5c3d4e]">詳細売上レポート</h2>
            </div>
            <div className="flex bg-[#f5f5f5] rounded-xl p-1">
              {(["daily", "weekly", "monthly"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 text-sm font-bold rounded-lg transition-colors ${
                    period === p
                      ? "bg-white text-[#5c3d4e] shadow-sm"
                      : "text-[#8b7082]"
                  }`}
                >
                  {p === "daily" ? "日次" : p === "weekly" ? "週次" : "月次"}
                </button>
              ))}
            </div>
          </div>

          {salesLoading ? (
            <div className="flex items-center justify-center h-64">
              <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
            </div>
          ) : salesReport ? (
            <>
              {/* サマリー */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                <div className="bg-[#fff5f8] rounded-xl p-3 text-center">
                  <p className="text-xs text-[#8b7082]">期間売上</p>
                  <p className="text-lg font-black text-[#5c3d4e]">
                    {formatCurrency(salesReport.summary.totalAmount)}
                  </p>
                </div>
                <div className="bg-[#fff5f8] rounded-xl p-3 text-center">
                  <p className="text-xs text-[#8b7082]">来店数</p>
                  <p className="text-lg font-black text-[#5c3d4e]">
                    {salesReport.summary.totalCount}回
                  </p>
                </div>
                <div className="bg-[#fff5f8] rounded-xl p-3 text-center">
                  <p className="text-xs text-[#8b7082]">客単価</p>
                  <p className="text-lg font-black text-[#5c3d4e]">
                    {formatCurrency(salesReport.summary.averageAmount)}
                  </p>
                </div>
                <div className="bg-[#fff5f8] rounded-xl p-3 text-center">
                  <p className="text-xs text-[#8b7082]">前期比</p>
                  <p className={`text-lg font-black flex items-center justify-center gap-1 ${
                    salesReport.summary.growthRate >= 0 ? "text-green-600" : "text-red-500"
                  }`}>
                    {salesReport.summary.growthRate >= 0 ? (
                      <IconArrowUp className="w-4 h-4" />
                    ) : (
                      <IconArrowDown className="w-4 h-4" />
                    )}
                    {Math.abs(salesReport.summary.growthRate)}%
                  </p>
                </div>
              </div>

              {/* 売上推移グラフ */}
              {salesReport.salesData.length > 0 && (
                <div className="h-48 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesReport.salesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e8b4c8" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10, fill: "#8b7082" }}
                        axisLine={{ stroke: "#e8b4c8" }}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#8b7082" }}
                        axisLine={{ stroke: "#e8b4c8" }}
                        tickFormatter={(value) => formatCurrency(value)}
                      />
                      <Tooltip
                        formatter={(value, name) => {
                          if (name === "amount") return [formatCurrency(value as number), "売上"];
                          return [`${value}回`, "来店数"];
                        }}
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "2px solid #e8b4c8",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="amount" fill="#ff8fab" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          ) : (
            <div className="h-64 flex items-center justify-center text-center">
              <p className="text-sm text-[#8b7082]">データがありません</p>
            </div>
          )}
        </div>

        {/* メニュー分析 */}
        {salesReport && salesReport.menuAnalysis.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-[#e8b4c8] p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-gradient-to-br from-[#f8a5c2] to-[#ff8fab]">
                <IconCut className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-bold text-[#5c3d4e]">メニュー別分析</h2>
            </div>
            <div className="space-y-3">
              {salesReport.menuAnalysis.slice(0, 10).map((menu, index) => {
                const maxAmount = salesReport.menuAnalysis[0]?.totalAmount || 1;
                const percentage = (menu.totalAmount / maxAmount) * 100;

                return (
                  <div key={menu.menuName} className="flex items-center gap-3">
                    <div className="w-6 text-center font-bold text-[#8b7082] text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#5c3d4e] text-sm">{menu.menuName}</span>
                        <span className="text-sm text-[#8b7082]">
                          {menu.count}回 / {formatCurrency(menu.totalAmount)}
                        </span>
                      </div>
                      <div className="h-2 bg-[#fce4ec] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#f8a5c2] to-[#ff8fab] rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {salesReport.menuAnalysis.length > 10 && (
              <p className="text-xs text-[#8b7082] text-center mt-3">
                他 {salesReport.menuAnalysis.length - 10} メニュー
              </p>
            )}
          </div>
        )}
      </div>
    </FileWindow>
  );
}
