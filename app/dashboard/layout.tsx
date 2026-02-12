import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#ffeef5] bg-dots overflow-hidden">
      <Sidebar />
      <main className="flex-1 p-3 sm:p-4 lg:p-6 flex flex-col min-w-0 lg:ml-0">
        {children}
      </main>
    </div>
  );
}
