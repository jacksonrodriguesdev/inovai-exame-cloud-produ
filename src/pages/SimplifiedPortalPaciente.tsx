import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Activity, 
  Download, 
  Calendar,
  FileText,
  User,
  LogOut
} from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface Exame {
  id: string;
  tipo: string;
  data_exame: string;
  status: string;
  comentarios?: string;
  arquivo_nome?: string;
  arquivo_url?: string;
  laudo_nome?: string;
  laudo_url?: string;
}

interface Paciente {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  data_nascimento?: string;
}

const SimplifiedPortalPaciente = () => {
  const [exames, setExames] = useState<Exame[]>([]);
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Mock patient ID - in a real app this would come from authentication
  const pacienteId = "mock-patient-id";

  useEffect(() => {
    fetchPatientData();
    fetchExames();
  }, []);

  const fetchPatientData = async () => {
    // Mock patient data for demonstration
    setPaciente({
      id: pacienteId,
      nome: "João Silva",
      email: "joao.silva@email.com",
      telefone: "(11) 99999-9999",
      data_nascimento: "1985-05-15"
    });
  };

  const fetchExames = async () => {
    try {
      const { data, error } = await supabase
        .from('exames')
        .select('*')
        .eq('paciente_id', pacienteId)
        .order('data_exame', { ascending: false });

      if (error) throw error;

      setExames(data || []);
    } catch (error) {
      console.error('Erro ao buscar exames:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar seus exames",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (url: string, fileName: string) => {
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleLogout = () => {
    toast({
      title: "Logout",
      description: "Você foi desconectado com sucesso",
    });
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'concluido':
        return 'success';
      case 'em_andamento':
        return 'warning';
      case 'pendente':
        return 'secondary';
      case 'cancelado':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'concluido':
        return 'Concluído';
      case 'em_andamento':
        return 'Em Andamento';
      case 'pendente':
        return 'Pendente';
      case 'cancelado':
        return 'Cancelado';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/10 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/10">
      {/* Header */}
      <header className="bg-background border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Activity className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-xl font-bold">Portal do Paciente</h1>
                <p className="text-sm text-muted-foreground">Seus exames e resultados</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline">
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Patient Info Sidebar */}
          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Meus Dados</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Nome</label>
                  <p className="font-medium">{paciente?.nome}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="text-sm">{paciente?.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Telefone</label>
                  <p className="text-sm">{paciente?.telefone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Data de Nascimento</label>
                  <p className="text-sm">
                    {paciente?.data_nascimento 
                      ? new Date(paciente.data_nascimento).toLocaleDateString('pt-BR')
                      : '-'
                    }
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Resumo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total de Exames</span>
                    <span className="font-medium">{exames.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Concluídos</span>
                    <span className="font-medium text-green-600">
                      {exames.filter(e => e.status === 'concluido').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Pendentes</span>
                    <span className="font-medium text-orange-600">
                      {exames.filter(e => e.status === 'pendente').length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Exams List */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Meus Exames</span>
                </CardTitle>
                <CardDescription>
                  Visualize e baixe os resultados dos seus exames
                </CardDescription>
              </CardHeader>
              <CardContent>
                {exames.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Nenhum exame encontrado</h3>
                    <p className="text-muted-foreground">
                      Seus exames aparecerão aqui quando estiverem disponíveis
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {exames.map((exame) => (
                      <Card key={exame.id} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h4 className="font-medium">{exame.tipo}</h4>
                                <Badge variant={getStatusColor(exame.status) as any}>
                                  {getStatusText(exame.status)}
                                </Badge>
                              </div>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                <div className="flex items-center space-x-1">
                                  <Calendar className="h-4 w-4" />
                                  <span>
                                    {new Date(exame.data_exame).toLocaleDateString('pt-BR')}
                                  </span>
                                </div>
                              </div>
                              {exame.comentarios && (
                                <p className="text-sm text-muted-foreground mt-2">
                                  {exame.comentarios}
                                </p>
                              )}
                            </div>
                            <div className="flex space-x-2">
                              {exame.arquivo_url && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDownload(exame.arquivo_url!, exame.arquivo_nome || 'exame')}
                                >
                                  <Download className="h-4 w-4 mr-1" />
                                  Arquivo
                                </Button>
                              )}
                              {exame.laudo_url && (
                                <Button
                                  size="sm"
                                  onClick={() => handleDownload(exame.laudo_url!, exame.laudo_nome || 'laudo')}
                                >
                                  <Download className="h-4 w-4 mr-1" />
                                  Laudo
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimplifiedPortalPaciente;