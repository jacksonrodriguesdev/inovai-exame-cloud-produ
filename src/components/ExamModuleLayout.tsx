import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ExamModuleSidebar } from "@/components/ExamModuleSidebar";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ui/theme-provider";
import { Sun, Moon } from "lucide-react";

const ExamModuleLayout = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const toggleTheme = () => setTheme(isDark ? "light" : "dark");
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
            <div className="ml-auto">
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span className="ml-2">{isDark ? "Modo Claro" : "Modo Escuro"}</span>
              </Button>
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