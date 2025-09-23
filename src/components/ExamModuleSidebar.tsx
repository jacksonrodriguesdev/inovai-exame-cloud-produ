import { Activity, Users, UserCheck, Settings, Home, LogOut, CreditCard } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useFuncionarioAuth } from "@/hooks/useFuncionarioAuth";

export function ExamModuleSidebar() {
  const location = useLocation();
  const currentPath = location.pathname;
  const navigate = useNavigate();
  const { toast } = useToast();
  const { logout: clinicaLogout } = useAuth();
  const { logout: funcionarioLogout } = useFuncionarioAuth();

  const isFuncionario =
    typeof window !== "undefined" &&
    localStorage.getItem("funcionario_logged") === "true";

  const handleLogout = () => {
    if (isFuncionario) {
      funcionarioLogout?.();
      toast({ title: "Logout realizado", description: "Você foi desconectado com sucesso" });
      navigate("/funcionario-login");
    } else {
      clinicaLogout?.();
      toast({ title: "Logout realizado", description: "Você foi desconectado com sucesso" });
      navigate("/clinica-login");
    }
  };

  const sidebarItems = isFuncionario
    ? [
        { title: "Dashboard", url: "/funcionario", icon: Home },
        { title: "Central de Exames", url: "/funcionario/central-exames", icon: Activity },
        { title: "Pacientes", url: "/funcionario/pacientes", icon: Users },
      ]
    : [
        { title: "Dashboard", url: "/dashboard", icon: Home },
        { title: "Central de Exames", url: "/central-exames", icon: Activity },
        { title: "Pacientes", url: "/pacientes", icon: Users },
        { title: "Funcionários", url: "/funcionarios", icon: UserCheck },
        { title: "Pagamentos", url: "/pagamentos", icon: CreditCard },
        { title: "Configurações", url: "/configuracoes-clinica", icon: Settings },
      ];

  const isActive = (path: string) =>
    currentPath === path ||
    currentPath.startsWith(path + "/") ||
    (path === "/dashboard" && currentPath === "/");

  const getNavCls = (path: string) =>
    isActive(path)
      ? "bg-primary/10 text-primary font-medium border-r-2 border-primary"
      : "hover:bg-muted/50 text-muted-foreground hover:text-foreground";

  return (
    <Sidebar className="w-60" collapsible="icon">
      <SidebarTrigger className="m-2 self-end" />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sm font-semibold text-primary">
            Módulo de Exames
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {sidebarItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className={getNavCls(item.url)}>
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="p-2">
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sair</span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}