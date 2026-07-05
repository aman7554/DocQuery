// client/app/page.tsx
import FileUploadComponent from "../components/file-upload";
import ChatComponent from "../components/chat";

export default function Home() {
  return (
    <div className="h-screen w-full bg-background text-foreground flex overflow-hidden antialiased">
      {/* Sidebar Panel - Stays completely static and height-locked */}
      <aside className="w-[25vw] h-full flex flex-col justify-between p-6 bg-sidebar text-sidebar-foreground border-r border-border overflow-hidden shrink-0">
        <div className="flex flex-col gap-y-6 w-full">
          {/* App Branding Header */}
          <div className="flex items-center gap-x-2.5 py-1">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shadow-sm">
              D
            </div>
            <span className="font-semibold text-sm tracking-tight">
              DocQuery AI
            </span>
          </div>

          {/* Document Upload Widget Component */}
          <div className="w-full pt-4">
            <FileUploadComponent />
          </div>
        </div>

        {/* Static Sidebar Footer */}
        <div className="text-[11px] text-muted-foreground tracking-wide font-medium">
          System: Qdrant / Gemini Live
        </div>
      </aside>

      {/* Main Content Pane - Set to overflow-hidden so child manages its own scrollbar */}
      <main className="w-[75vw] h-full flex flex-col bg-background overflow-hidden">
        <ChatComponent />
      </main>
    </div>
  );
}