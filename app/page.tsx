import { Sidebar } from "@/components/dashboard/sidebar";
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { JournalChat } from "@/components/dashboard/journal-chat";
import { FileWindow } from "@/components/ui/file-window";

export default function Page() {
    return (
        <div className="flex h-screen bg-[#ffeef5] bg-dots overflow-hidden">
            <Sidebar />
            <main className="flex-1 p-3 sm:p-4 lg:p-6 flex flex-col min-w-0 lg:ml-0">
                <FileWindow title="DASHBOARD" className="flex-1 flex flex-col min-h-0">
                    <div className="flex flex-row gap-2 sm:gap-4 lg:gap-6 flex-1 min-h-0 overflow-hidden">
                        {/* 左側: ダッシュボード (60%) */}
                        <div className="flex-[6] min-w-0 flex flex-col overflow-hidden">
                            <DashboardContent />
                        </div>
                        
                        {/* 右側: ジャーナル/チャット (40%) */}
                        <div className="flex-[4] min-w-0 border-l-2 border-dashed border-[#e8b4c8] pl-2 sm:pl-4 lg:pl-6 flex flex-col overflow-hidden">
                            <JournalChat />
                        </div>
                    </div>
                </FileWindow>
            </main>
        </div>
    );
}