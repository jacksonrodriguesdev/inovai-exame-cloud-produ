import { Activity, Users, UserCheck, Settings, Home } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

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
  useSidebar,
} from "@/components/ui/sidebar";

export function ExamModuleSidebar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const isFuncionario =
    typeof window !== "undefined" &&
    localStorage.getItem("funcionario_logged") === "true";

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
    </Sidebar>
  );
}