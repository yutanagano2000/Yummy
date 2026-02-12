import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { JournalChat } from "@/components/dashboard/journal-chat";
import { FileWindow } from "@/components/ui/file-window";

export default function DashboardPage() {
  return (
    <FileWindow title="DASHBOARD" className="flex-1 flex flex-col min-h-0">
      <div className="flex flex-col md:flex-row gap-4 md:gap-6 flex-1 min-h-0">
        <div className="flex-1 md:flex-[6] min-w-0 flex flex-col overflow-hidden">
          <DashboardContent />
        </div>

        <div className="flex-1 md:flex-[4] min-w-0 border-t-2 md:border-t-0 md:border-l-2 border-dashed border-[#e8b4c8] pt-4 md:pt-0 md:pl-6 flex flex-col">
          <JournalChat />
        </div>
      </div>
    </FileWindow>
  );
}
