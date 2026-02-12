export interface Appointment {
  id: string;
  customerId: string | null;
  customer: { name: string } | null;
  customerName: string | null;
  startTime: string;
  endTime: string | null;
  menuName: string;
  status: "scheduled" | "completed" | "cancelled";
}

export interface DashboardData {
  salesTarget: {
    current: number;
    target: number;
    progress: number;
  };
  loyalCustomers: {
    name: string;
    amount: number;
    decile: number;
  }[];
  revisitCustomers: {
    name: string;
    daysElapsed: number;
    cycle: number;
  }[];
  recentCustomers: {
    name: string;
    lastVisitDate: string;
  }[];
}

export interface DashboardCardProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  hasBookmark?: boolean;
  className?: string;
}
