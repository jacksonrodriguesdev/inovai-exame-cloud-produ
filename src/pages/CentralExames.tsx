
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Plus, Activity } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import SimpleExamModal from "@/components/SimpleExamModal";
import ExamsDashboard from "@/components/exames/ExamsDashboard";
// ExamsFilters removed for simplified exam module
import ExamsTable from "@/components/exames/ExamsTable";
import ExameViewModal from "@/components/ExameViewModal";   // << novo import

interface Exame {
  id: string;
  tipo: string;
  data_exame: string;
  status?: string;
  comentarios?: string;
  arquivos_nomes?: string[] | null;
  arquivos_urls?: string[] | null;

  laudo_nome?: string | null;
  laudo_url?: string | null;

  created_at: string;
  paciente_id: string;
  medico_id?: string;
  categoria_id?: string;
  convenio_id?: string;

  paciente_nome?: string;
  medico_nome?: string;
  categoria_nome?: string;
  convenio_nome?: string;
}

const CentralExames = () => {
  const [exames, setExames] = useState<Exame[]>([]);
  const [filteredExames, setFilteredExames] = useState<Exame[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExame, setSelectedExame] = useState<Exame | null>(null);
  const [filtros, setFiltros] = useState({
    termoBusca: '',
    dataInicio: undefined,
    dataFim: undefined,
    categoria: 'todos',
    status: 'todos',
    medico: 'todos',
    convenio: 'todos'
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchExames();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filtros, exames]);

  const applyFilters = () => {
    let filtered = [...exames];

    // Filtro por termo de busca
    if (filtros.termoBusca) {
      const termo = filtros.termoBusca.toLowerCase();
      filtered = filtered.filter(exame => 
        exame.tipo?.toLowerCase().includes(termo) ||
        exame.paciente_nome?.toLowerCase().includes(termo) ||
        exame.medico_nome?.toLowerCase().includes(termo)
      );
    }

    // Filtro por data
    if (filtros.dataInicio) {
      filtered = filtered.filter(exame => 
        new Date(exame.data_exame) >= new Date(filtros.dataInicio + 'T00:00:00')
      );
    }

    if (filtros.dataFim) {
      filtered = filtered.filter(exame => 
        new Date(exame.data_exame) <= new Date(filtros.dataFim + 'T23:59:59')
      );
    }

    // Filtro por categoria
    if (filtros.categoria !== 'todos') {
      filtered = filtered.filter(exame => exame.tipo === filtros.categoria);
    }

    // Filtro por status
    if (filtros.status !== 'todos') {
      filtered = filtered.filter(exame => exame.status === filtros.status);
    }

    // Filtro por médico
    if (filtros.medico !== 'todos') {
      filtered = filtered.filter(exame => exame.medico_id === filtros.medico);
    }

    // Filtro por convênio
    if (filtros.convenio !== 'todos') {
      if (filtros.convenio === 'particular') {
        filtered = filtered.filter(exame => !exame.convenio_id);
      } else {
        filtered = filtered.filter(exame => exame.convenio_id === filtros.convenio);
      }
    }

    setFilteredExames(filtered);
  };

  const fetchExames = async () => {
    try {
      console.log('Buscando exames...');

      const { data, error } = await supabase
        .from('exames')
        .select(`
          *,
          pacientes!inner(nome)
        `)
        .eq('clinica_id', '00000000-0000-0000-0000-000000000001')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar exames:', error);
        throw error;
      }

      console.log('Exames encontrados:', data);

      // Remove o campo 'pacientes' que vem do join e adiciona 'paciente_nome'
      const examesWithNames: Exame[] = (data ?? []).map((exame: any) => {
        const { pacientes, ...rest } = exame;   // <— descarta pacientes
        return {
          ...rest,
          paciente_nome: pacientes?.nome || 'Paciente não encontrado',
        };
      });

      setExames(examesWithNames);
      setFilteredExames(examesWithNames);
      
      toast({
        title: "Sucesso",
        description: `${examesWithNames.length} exames carregados com sucesso`,
      });
    } catch (error) {
      console.error('Erro ao buscar exames:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar exames. Verifique sua conexão.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddExame = () => {
    console.log('Abrindo modal para adicionar exame');
    setSelectedExame(null);
    setIsModalOpen(true);
  };

  const [isExamViewOpen, setIsExamViewOpen] = useState(false);   // << novo estado
  const handleViewExame = (exame: Exame) => {
    console.log('Abrindo modal para visualizar exame:', exame.id);
    setSelectedExame(exame);
    setIsExamViewOpen(true);               // << abre modal de visualização
  };

  const closeViewModal = () => {           // << função utilitária
    setIsExamViewOpen(false);
    setSelectedExame(null);
  };

  const closeModal = () => {
    console.log('Fechando modal e recarregando exames');
    setIsModalOpen(false);
    setSelectedExame(null);
    // Recarregar os exames após fechar o modal
    fetchExames();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <Activity className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Central de Exames</h1>
            <p className="text-muted-foreground">Gerencie todos os exames da clínica</p>
          </div>
        </div>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando exames...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Activity className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Central de Exames</h1>
            <p className="text-muted-foreground">Controle completo de todos os exames da clínica</p>
          </div>
        </div>
        <Button onClick={handleAddExame} className="flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Novo Exame</span>
        </Button>
      </div>

      {/* Dashboard de Métricas */}
      <ExamsDashboard exames={exames} />

      {/* Filtros removed for simplified exam module */}

      {/* Tabela/Cards de Exames */}
      <ExamsTable 
        exames={filteredExames}
        onViewExame={handleViewExame}
        loading={loading}
      />

      {/* Modal de Exame */}
      <SimpleExamModal
        isOpen={isModalOpen}
        onClose={closeModal}
        exam={selectedExame}
        onSuccess={closeModal}
      />

      {/* Modal de Visualização */}
      <ExameViewModal
        isOpen={isExamViewOpen}
        onClose={closeViewModal}
        exame={selectedExame}
      />
    </div>
  );
};

export default CentralExames;
