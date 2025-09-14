import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ExamModuleSidebar } from "@/components/ExamModuleSidebar";

const ExamModuleLayout = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <ExamModuleSidebar />
        
        <div className="flex-1 flex flex-col">
          <header className="h-12 flex items-center border-b bg-background px-4">
            <SidebarTrigger className="mr-4" />
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-semibold text-primary">Sistema de Exames</h1>
            </div>
          </header>
          
          <main className="flex-1 p-6 bg-muted/10">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ExamModuleLayout;