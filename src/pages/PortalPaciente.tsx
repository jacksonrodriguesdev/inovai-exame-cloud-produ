import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Download, Calendar, User, LogOut, RefreshCw, Eye } from "lucide-react";
import ExameViewModal from '@/components/ExameViewModal';
import { usePacienteAuth } from '@/hooks/usePacienteAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Exame {
  id: string;
  tipo: string;
  data_exame: string;
  status: string;
  comentarios: string;
  arquivo_url: string | null;
  arquivo_nome: string | null;
  laudo_url: string | null;
  laudo_nome: string | null;
  medico_responsavel: string | null;
}

const PortalPaciente = () => {
  const [exames, setExames] = useState<Exame[]>([]);
  const [loading, setLoading] = useState(true);
  const [pacienteInfo, setPacienteInfo] = useState<any>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedExame, setSelectedExame] = useState<Exame | null>(null);
  const { isAuthenticated, pacienteId, logout, loading: authLoading } = usePacienteAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/paciente-login');
    } else if (isAuthenticated && pacienteId) {
      fetchPacienteInfo();
      fetchExames();
    }
  }, [isAuthenticated, authLoading, pacienteId, navigate]);

  const fetchPacienteInfo = async () => {
    if (!pacienteId) return;

    try {
      const { data, error } = await supabase
        .from('pacientes')
        .select('*')
        .eq('id', pacienteId)
        .single();

      if (error) throw error;
      setPacienteInfo(data);
    } catch (error) {
      console.error('Erro ao buscar informações do paciente:', error);
    }
  };

  const fetchExames = async () => {
    if (!pacienteId) return;

    setLoading(true);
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

  const handleDownload = async (bucketPath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('exames-arquivos')
        .download(bucketPath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Download iniciado",
        description: `Download de ${fileName} iniciado`,
      });
    } catch (error) {
      console.error('Erro no download:', error);
      toast({
        title: "Erro no download",
        description: "Não foi possível fazer o download do arquivo",
        variant: "destructive"
      });
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'concluido':
        return 'default';
      case 'em_andamento':
        return 'secondary';
      case 'pendente':
        return 'outline';
      case 'cancelado':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: string) => {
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

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Portal do Paciente</h1>
            {pacienteInfo && (
              <p className="text-gray-600">Bem-vindo(a), {pacienteInfo.nome}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={fetchExames}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>

        {/* Informações do Paciente */}
        {pacienteInfo && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Suas Informações
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Nome Completo</p>
                  <p className="font-medium">{pacienteInfo.nome}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{pacienteInfo.email || 'Não informado'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Telefone</p>
                  <p className="font-medium">{pacienteInfo.telefone || 'Não informado'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Lista de Exames */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Seus Exames ({exames.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : exames.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">Nenhum exame encontrado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo de Exame</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Médico</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Arquivos</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exames.map((exame) => (
                      <TableRow key={exame.id}>
                        <TableCell className="font-medium">{exame.tipo}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            {format(new Date(exame.data_exame), 'dd/MM/yyyy', { locale: ptBR })}
                          </div>
                        </TableCell>
                        <TableCell>{exame.medico_responsavel || 'Não informado'}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(exame.status)}>
                            {getStatusLabel(exame.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {exame.arquivo_url && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(exame.arquivo_url!, exame.arquivo_nome!)}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Exame
                              </Button>
                            )}
                            {exame.laudo_url && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(exame.laudo_url!, exame.laudo_nome!)}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Laudo
                              </Button>
                            )}
                            {!exame.arquivo_url && !exame.laudo_url && (
                              <span className="text-sm text-gray-500">Sem arquivos</span>
                            )}
                            {/* Botão para abrir o modal de visualização */}
                            <Button
                              size="sm"
                              onClick={() => { setSelectedExame(exame); setViewModalOpen(true); }}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Visualizar
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
        {selectedExame && (
          <ExameViewModal
            isOpen={viewModalOpen}
            onClose={() => setViewModalOpen(false)}
            exame={selectedExame}
          />
        )}
      </div>
    </div>
  );
};

export default PortalPaciente;