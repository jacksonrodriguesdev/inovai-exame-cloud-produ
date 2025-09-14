import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Activity, 
  Users, 
  FileText, 
  Plus,
  TrendingUp,
  Clock,
  CheckCircle
} from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface DashboardStats {
  totalExames: number;
  examesPendentes: number;
  examesConcluidos: number;
  totalPacientes: number;
}

const ExamModuleDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalExames: 0,
    examesPendentes: 0,
    examesConcluidos: 0,
    totalPacientes: 0
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  const isFuncionario =
    typeof window !== "undefined" &&
    localStorage.getItem("funcionario_logged") === "true";

  const toCentralExames = isFuncionario ? '/funcionario/central-exames' : '/central-exames';
  const toPacientes = isFuncionario ? '/funcionario/pacientes' : '/pacientes';

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const clinicaId = '00000000-0000-0000-0000-000000000001';

      // Buscar estatísticas de exames
      const { data: exames, error: examesError } = await supabase
        .from('exames')
        .select('status')
        .eq('clinica_id', clinicaId);

      if (examesError) throw examesError;

      // Buscar total de pacientes
      const { data: pacientes, error: pacientesError } = await supabase
        .from('pacientes')
        .select('id')
        .eq('clinica_id', clinicaId);

      if (pacientesError) throw pacientesError;

      const totalExames = exames?.length || 0;
      const examesPendentes = exames?.filter(e => e.status === 'pendente').length || 0;
      const examesConcluidos = exames?.filter(e => e.status === 'concluido').length || 0;
      const totalPacientes = pacientes?.length || 0;

      setStats({
        totalExames,
        examesPendentes,
        examesConcluidos,
        totalPacientes
      });

    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar estatísticas do dashboard",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: "Novo Exame",
      description: "Registrar um novo exame",
      icon: Plus,
      action: () => navigate(toCentralExames),
      color: "bg-blue-500"
    },
    {
      title: "Ver Pacientes",
      description: "Gerenciar pacientes",
      icon: Users,
      action: () => navigate(toPacientes),
      color: "bg-green-500"
    },
    {
      title: "Central de Exames",
      description: "Visualizar todos os exames",
      icon: Activity,
      action: () => navigate(toCentralExames),
      color: "bg-purple-500"
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          Módulo de Exames
        </h2>
        <p className="text-muted-foreground">
          Sistema especializado em gestão de exames médicos
        </p>
      </div>
      
      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Exames</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalExames}</div>
            <p className="text-xs text-muted-foreground">
              Exames registrados no sistema
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.examesPendentes}</div>
            <p className="text-xs text-muted-foreground">
              Aguardando processamento
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Concluídos</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.examesConcluidos}</div>
            <p className="text-xs text-muted-foreground">
              Exames finalizados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pacientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPacientes}</div>
            <p className="text-xs text-muted-foreground">
              Pacientes cadastrados
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Acesse rapidamente as principais funcionalidades
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto p-4 flex flex-col items-center space-y-2"
                onClick={action.action}
              >
                <div className={`p-2 rounded-full ${action.color} text-white`}>
                  <action.icon className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <div className="font-medium">{action.title}</div>
                  <div className="text-xs text-muted-foreground">{action.description}</div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Exames Recentes</CardTitle>
            <CardDescription>
              Últimos exames registrados no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center text-muted-foreground py-4">
              Nenhum exame registrado ainda
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pacientes Recentes</CardTitle>
            <CardDescription>
              Pacientes cadastrados recentemente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center text-muted-foreground py-4">
              Nenhum paciente cadastrado ainda
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ExamModuleDashboard;