
import { Link, useLocation } from 'react-router-dom';
import { 
  Users, 
  FileText, 
  Heart, 
  LogOut, 
  Sun,
  Moon,
  Calendar,
  Settings,
  CreditCard,
  Home,
  Tag,
  UserCheck,
  Activity,
  Folder,
  Building,
  Pill,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ui/theme-provider";
import { useClinica } from "@/hooks/useClinica";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { clinica } = useClinica();
  const { toast } = useToast();
  const { setOpenMobile } = useSidebar();
  const [dashboardOpen, setDashboardOpen] = useState(
    location.pathname === '/dashboard' || location.pathname === '/dashboard-financeiro'
  );

  const isDark = theme === 'dark';
  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  const handleLogout = () => {
    toast({
      title: "Logout realizado",
      description: "Até logo!",
    });
    navigate('/');
  };

  const handleMenuItemClick = () => {
    setOpenMobile(false);
  };

  const dashboardItems = [
    //{ icon: Home, label: 'Dashboard Principal', path: '/dashboard' },
    { icon: Activity, label: 'Central de Exames', path: '/exames' },
    //{ icon: TrendingUp, label: 'Dashboard Financeiro', path: '/dashboard-financeiro' },
  ];

  const menuItems = [
    //{ icon: Calendar, label: 'Agendamentos', path: '/agenda' },
    { icon: Users, label: 'Pacientes', path: '/pacientes' },
    // DESATIVADO: Prontuários comentado temporariamente
    { icon: ClipboardList, label: 'Prontuários', path: '/prontuarios' },
    ,
    //{ icon: Pill, label: 'Receitas', path: '/receitas' },
    { icon: Heart, label: 'Médicos', path: '/medicos' },
    { icon: Users, label: 'Usuarios', path: '/funcionarios' },
    //{ icon: Activity, label: 'Monitoramento', path: '/monitoramento-funcionarios' },
    //{ icon: FileText, label: 'Relatórios', path: '/relatorios' },
    //{ icon: CreditCard, label: 'Pagamentos', path: '/pagamentos' },
    //{ icon: CreditCard, label: 'Convênios', path: '/convenios' },
    { icon: Folder, label: 'Categorias', path: '/categorias' },
    //{ icon: Mail, label: 'Configuração de Emails', path: '/configuracao-emails' },
    { icon: Building, label: 'Perfil da Clínica', path: '/perfil-clinica' },
    { icon: Settings, label: 'Configurações', path: '/configuracoes' },
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const isDashboardActive = dashboardItems.some(item => isActive(item.path));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center space-x-3 p-4">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 rounded-lg">
            <Heart className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <h1 className="text-xl font-bold truncate text-sidebar-foreground">
              {clinica?.nome || 'Inovai Pro'}
            </h1>
            <p className="text-sm text-sidebar-foreground/70">
              Dashboard
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {/* Dashboard com submenu */}
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setDashboardOpen(!dashboardOpen)}
                  isActive={isDashboardActive}
                  className="flex items-center justify-between w-full"
                >
                  <div className="flex items-center space-x-3">
                    <Home className="h-5 w-5" />
                    <span>Dashboard</span>
                  </div>
                  {dashboardOpen ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </SidebarMenuButton>
                
                {dashboardOpen && (
                  <div className="ml-6 mt-1 space-y-1">
                    {dashboardItems.map((item) => (
                      <SidebarMenuButton key={item.path} asChild isActive={isActive(item.path)}>
                        <Link 
                          to={item.path} 
                          className="flex items-center space-x-3 text-sm"
                          onClick={handleMenuItemClick}
                        >
                          <item.icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    ))}
                  </div>
                )}
              </SidebarMenuItem>

              {/* Outros itens do menu */}
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={isActive(item.path)}>
                    <Link 
                      to={item.path} 
                      className="flex items-center space-x-3"
                      onClick={handleMenuItemClick}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

              {/* DESATIVADO: Prontuários - Temporariamente comentado */}
              {/* 
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  isActive={isActive('/prontuarios')}
                  className="opacity-50 cursor-not-allowed"
                  disabled
                >
                  <div className="flex items-center space-x-3 text-gray-400">
                    <ClipboardList className="h-5 w-5" />
                    <span>Prontuários (Em desenvolvimento)</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              */}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="p-4 space-y-2">
          <Button
            onClick={toggleTheme}
            variant="outline"
            size="sm"
            className="w-full flex items-center space-x-2 group-data-[collapsible=icon]:hidden"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{isDark ? 'Modo Claro' : 'Modo Escuro'}</span>
          </Button>
          
          <Button 
            onClick={handleLogout} 
            variant="outline" 
            size="sm" 
            className="w-full flex items-center space-x-2 group-data-[collapsible=icon]:hidden"
          >
            <LogOut className="h-4 w-4" />
            <span>Sair</span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
