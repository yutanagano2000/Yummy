import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { unauthorized, success, handleApiError } from "@/lib/api-utils";

interface VisitReminder {
  type: "revisit";
  customerId: string;
  customerName: string;
  daysElapsed: number;
  averageCycle: number;
  lastVisitDate: string;
  priority: "high" | "medium" | "low";
}

interface BirthdayReminder {
  type: "birthday";
  customerId: string;
  customerName: string;
  birthDate: string;
  daysUntil: number;
  age: number | null;
}

interface AppointmentReminder {
  type: "appointment";
  appointmentId: string;
  customerName: string;
  startTime: string;
  menuName: string;
  isToday: boolean;
}

type Reminder = VisitReminder | BirthdayReminder | AppointmentReminder;

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const now = new Date();
    const reminders: Reminder[] = [];

    // 1. 再来店リマインダー（来店サイクルを超過した顧客）
    const customersWithVisits = await prisma.customer.findMany({
      where: { userId: user.id },
      include: {
        visits: {
          orderBy: { visitDate: "desc" },
          select: { visitDate: true },
        },
      },
    });

    for (const customer of customersWithVisits) {
      if (customer.visits.length < 2) continue;

      // 来店間隔の平均を計算
      const intervals: number[] = [];
      for (let i = 0; i < customer.visits.length - 1; i++) {
        const current = new Date(customer.visits[i].visitDate);
        const previous = new Date(customer.visits[i + 1].visitDate);
        const diffDays = Math.floor((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24));
        intervals.push(diffDays);
      }

      const averageCycle = Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length);
      const lastVisit = new Date(customer.visits[0].visitDate);
      const daysElapsed = Math.floor((now.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24));

      // サイクルを超過している場合
      if (daysElapsed > averageCycle) {
        const overdueDays = daysElapsed - averageCycle;
        let priority: "high" | "medium" | "low" = "low";
        if (overdueDays > 30) priority = "high";
        else if (overdueDays > 14) priority = "medium";

        reminders.push({
          type: "revisit",
          customerId: customer.id,
          customerName: customer.name,
          daysElapsed,
          averageCycle,
          lastVisitDate: lastVisit.toISOString(),
          priority,
        });
      }
    }

    // 2. 誕生日リマインダー（今後7日以内）
    const customersWithBirthday = await prisma.customer.findMany({
      where: {
        userId: user.id,
        birthDate: { not: null },
      },
      select: {
        id: true,
        name: true,
        birthDate: true,
      },
    });

    for (const customer of customersWithBirthday) {
      if (!customer.birthDate) continue;

      const birthDate = new Date(customer.birthDate);
      const thisYearBirthday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());

      // 今年の誕生日が過ぎていたら来年
      if (thisYearBirthday < now) {
        thisYearBirthday.setFullYear(thisYearBirthday.getFullYear() + 1);
      }

      const daysUntil = Math.floor((thisYearBirthday.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (daysUntil <= 7) {
        const age = now.getFullYear() - birthDate.getFullYear();
        reminders.push({
          type: "birthday",
          customerId: customer.id,
          customerName: customer.name,
          birthDate: customer.birthDate.toISOString(),
          daysUntil,
          age: daysUntil === 0 ? age : age + 1,
        });
      }
    }

    // 3. 予約リマインダー（今日と明日）
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 2);
    tomorrow.setHours(0, 0, 0, 0);

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const appointments = await prisma.appointment.findMany({
      where: {
        userId: user.id,
        status: "scheduled",
        startTime: {
          gte: todayStart,
          lt: tomorrow,
        },
      },
      include: {
        customer: {
          select: { name: true },
        },
      },
      orderBy: { startTime: "asc" },
    });

    for (const apt of appointments) {
      const startTime = new Date(apt.startTime);
      const isToday = startTime.toDateString() === now.toDateString();

      reminders.push({
        type: "appointment",
        appointmentId: apt.id,
        customerName: apt.customer?.name || apt.customerName || "未登録顧客",
        startTime: apt.startTime.toISOString(),
        menuName: apt.menuName,
        isToday,
      });
    }

    // ソート: 優先度と種類でソート
    reminders.sort((a, b) => {
      // 今日の予約を最優先
      if (a.type === "appointment" && (a as AppointmentReminder).isToday) return -1;
      if (b.type === "appointment" && (b as AppointmentReminder).isToday) return 1;

      // 誕生日
      if (a.type === "birthday" && b.type !== "birthday") return -1;
      if (b.type === "birthday" && a.type !== "birthday") return 1;

      // 再来店リマインダーは優先度順
      if (a.type === "revisit" && b.type === "revisit") {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[(a as VisitReminder).priority] - priorityOrder[(b as VisitReminder).priority];
      }

      return 0;
    });

    // 統計
    const stats = {
      total: reminders.length,
      revisit: reminders.filter((r) => r.type === "revisit").length,
      birthday: reminders.filter((r) => r.type === "birthday").length,
      appointment: reminders.filter((r) => r.type === "appointment").length,
      highPriority: reminders.filter((r) => r.type === "revisit" && (r as VisitReminder).priority === "high").length,
    };

    return success({ reminders, stats });
  } catch (error) {
    return handleApiError(error, "リマインダーの取得に失敗しました");
  }
}
