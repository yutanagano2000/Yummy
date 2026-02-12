import { LoyalCustomerData, ReturnCustomerData } from "./_types";

export const loyalCustomerData: LoyalCustomerData[] = [
  {
    name: "山田 太郎",
    purchaseAmount: "¥245,000",
    visitCount: 24,
    decile: 1,
    recommendation: "VIP特典の案内",
  },
  {
    name: "佐藤 花子",
    purchaseAmount: "¥198,000",
    visitCount: 18,
    decile: 1,
    recommendation: "新商品の優先案内",
  },
  {
    name: "鈴木 一郎",
    purchaseAmount: "¥156,000",
    visitCount: 15,
    decile: 2,
    recommendation: "ポイント2倍キャンペーン",
  },
  {
    name: "田中 美咲",
    purchaseAmount: "¥134,000",
    visitCount: 12,
    decile: 2,
    recommendation: "来店促進クーポン",
  },
  {
    name: "高橋 健太",
    purchaseAmount: "¥98,000",
    visitCount: 8,
    decile: 3,
    recommendation: "リピート割引の案内",
  },
];

export const returnCustomerData: ReturnCustomerData[] = [
  {
    name: "伊藤 誠",
    lastVisitDate: "2025/12/15",
    daysPassed: 29,
    visitCycle: "月1回",
  },
  {
    name: "渡辺 真理",
    lastVisitDate: "2025/12/01",
    daysPassed: 43,
    visitCycle: "月2回",
  },
  {
    name: "小林 大輔",
    lastVisitDate: "2025/11/20",
    daysPassed: 54,
    visitCycle: "月1回",
  },
  {
    name: "加藤 恵",
    lastVisitDate: "2025/11/10",
    daysPassed: 64,
    visitCycle: "2週間に1回",
  },
  {
    name: "吉田 翔太",
    lastVisitDate: "2025/10/25",
    daysPassed: 80,
    visitCycle: "月1回",
  },
];
