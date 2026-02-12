export interface LoyalCustomerData {
  name: string;
  purchaseAmount: string;
  visitCount: number;
  decile: number;
  recommendation: string;
}

export interface ReturnCustomerData {
  name: string;
  lastVisitDate: string;
  daysPassed: number;
  visitCycle: string;
}
