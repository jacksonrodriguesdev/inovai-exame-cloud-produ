
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Search, Eye, Download, FileText, Filter, Edit, Trash2, Plus, Calendar, User } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import SimpleExamModal from "@/components/SimpleExamModal";
import ExameViewModal from "@/components/ExameViewModal";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { useClinica } from '@/hooks/useClinica';

const Exames = () => {
  const [exams, setExams] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, exam: null });
  const [isDeleting, setIsDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { clinica, loading: clinicaLoading } = useClinica();

  useEffect(() => {
    if (!clinicaLoading && clinica?.id) {
      fetchExams();
    } else if (!clinicaLoading && !clinica) {
      setLoading(false);
    }
  }, [clinica, clinicaLoading]);

  const fetchExams = async () => {
    if (!clinica?.id) {
      setExams([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('exames')
        .select(`
          *,
          pacientes(nome, cpf),
          medicos(nome_completo, crm)
        `)
        .eq('clinica_id', clinica.id)
        .order('data_exame', { ascending: false });

      if (error) {
        throw error;
      }
      
      setExams(data || []);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: "Erro ao carregar exames",
        variant: "destructive"
      });
      setExams([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExam = async () => {
    if (!deleteDialog.exam) return;
    
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('exames')
        .delete()
        .eq('id', deleteDialog.exam.id);

      if (error) throw error;
      
      toast({ title: "Exame excluído com sucesso!" });
      fetchExams();
      setDeleteDialog({ open: false, exam: null });
    } catch (error: any) {
      toast({
        title: "Erro",
        description: "Erro ao excluir exame",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownload = (exam: any) => {
    const downloadUrl = exam.laudo_url || exam.arquivo_url;
    const downloadName = exam.laudo_nome || exam.arquivo_nome || 'documento';
    
    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = downloadName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      toast({
        title: "Aviso",
        description: "Nenhum arquivo disponível para download",
        variant: "destructive"
      });
    }
  };

  const handleViewExam = (exam: any) => {
    setSelectedExam(exam);
    setIsViewModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'disponivel': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'processando': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'revisao': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'disponivel': return 'Disponível';
      case 'processando': return 'Processando';
      case 'revisao': return 'Em Revisão';
      default: return status;
    }
  };

  const filteredExams = exams.filter(exam => {
    const searchLower = searchTerm.toLowerCase();
    
    // Busca por múltiplos campos
    const matchesSearch = !searchTerm || 
      (exam.pacientes?.nome && exam.pacientes.nome.toLowerCase().includes(searchLower)) ||
      (exam.tipo && exam.tipo.toLowerCase().includes(searchLower)) ||
      (exam.medicos?.nome_completo && exam.medicos.nome_completo.toLowerCase().includes(searchLower)) ||
      (exam.pacientes?.cpf && exam.pacientes.cpf.toLowerCase().includes(searchLower));
    
    // Filtro por status
    const matchesStatus = statusFilter === 'all' || exam.status === statusFilter;
    
    // Filtro por tipo
    const matchesType = typeFilter === 'all' || exam.tipo === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const examTypes = [...new Set(exams.map(exam => exam.tipo))].filter(Boolean);
  const examStatuses = [...new Set(exams.map(exam => exam.status))].filter(Boolean);

  const stats = {
    total: exams.length,
    disponivel: exams.filter(e => e.status === 'disponivel').length,
    processando: exams.filter(e => e.status === 'processando').length,
    revisao: exams.filter(e => e.status === 'revisao').length
  };

  if (clinicaLoading || loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando exames...</p>
        </div>
      </div>
    );
  }

  if (!clinica) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Clínica não encontrada
            </h3>
            <p className="text-gray-500 mb-4">
              Não foi possível carregar os dados da clínica.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header com estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600 dark:text-blue-300" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <FileText className="h-6 w-6 text-green-600 dark:text-green-300" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Disponível</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.disponivel}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <FileText className="h-6 w-6 text-yellow-600 dark:text-yellow-300" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Processando</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.processando}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <FileText className="h-6 w-6 text-purple-600 dark:text-purple-300" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Em Revisão</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.revisao}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros e Busca */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Filtros e Busca</span>
            </CardTitle>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                setSelectedExam(null);
                setIsModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Novo Exame
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por paciente, tipo, médico ou CPF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                {examStatuses.map(status => (
                  <SelectItem key={status} value={status}>{getStatusText(status)}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tipo de exame" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                {examTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setTypeFilter('all');
              }}
            >
              Limpar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Exames */}
      <div className="grid gap-4">
        {filteredExams.map((exam) => (
          <Card key={exam.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
                      <FileText className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                          {exam.tipo}
                        </h3>
                        <Badge className={getStatusColor(exam.status)}>
                          {getStatusText(exam.status)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <p className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {exam.pacientes?.nome} ({exam.pacientes?.cpf})
                        </p>
                        <p className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(exam.data_exame).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      {exam.medicos && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          <strong>Médico:</strong> {exam.medicos.nome_completo} - {exam.medicos.crm}
                        </p>
                      )}
                      {exam.comentarios && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                          <strong>Observações:</strong> {exam.comentarios}
                        </p>
                      )}
                      <div className="text-xs text-gray-400 mt-2 space-y-1">
                        {exam.laudo_nome && (
                          <p>Laudo: {exam.laudo_nome}</p>
                        )}
                        {exam.imagens_nomes && exam.imagens_nomes.length > 0 && (
                          <p>Imagens: {exam.imagens_nomes.length} arquivo(s)</p>
                        )}
                        {exam.arquivo_nome && (
                          <p>Arquivo: {exam.arquivo_nome}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    title="Visualizar"
                    onClick={() => handleViewExam(exam)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    title="Download"
                    onClick={() => handleDownload(exam)}
                    disabled={!exam.laudo_url && !exam.arquivo_url}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    title="Editar"
                    onClick={() => {
                      setSelectedExam(exam);
                      setIsModalOpen(true);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Excluir"
                    onClick={() => setDeleteDialog({ open: true, exam })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredExams.length === 0 && !loading && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-gray-400 mb-4">
              <FileText className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all' 
                ? 'Nenhum exame encontrado com os filtros aplicados' 
                : 'Nenhum exame cadastrado'}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Tente ajustar seus filtros de busca'
                : 'Adicione o primeiro exame para começar'}
            </p>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                setSelectedExam(null);
                setIsModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              {exams.length === 0 ? 'Adicionar Primeiro Exame' : 'Novo Exame'}
            </Button>
          </CardContent>
        </Card>
      )}

      <SimpleExamModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedExam(null);
        }}
        onSuccess={fetchExams}
        exam={selectedExam}
      />

      <ExameViewModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedExam(null);
        }}
        exame={selectedExam}
      />

      <DeleteConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, exam: null })}
        onConfirm={handleDeleteExam}
        title="Confirmar Exclusão"
        description={`Tem certeza que deseja excluir o exame "${deleteDialog.exam?.tipo}"? Esta ação não pode ser desfeita.`}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default Exames;
