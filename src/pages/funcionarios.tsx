import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Users, UserPlus } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import { useClinica } from "@/hooks/useClinica";
import FuncionarioModal from "@/components/FuncionarioModal";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";

interface Funcionario {
  id: string;
  nome_completo: string;
  cpf: string;
  rg?: string;
  funcao: string;
  email?: string;
  telefone?: string;
  endereco?: string;
  cep?: string;
  ativo: boolean;
  created_at: string;
}

const Funcionarios = () => {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFuncionario, setSelectedFuncionario] = useState<Funcionario | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [funcionarioToDelete, setFuncionarioToDelete] = useState<Funcionario | null>(null);
  const { toast } = useToast();
  const { clinica } = useClinica();

  useEffect(() => {
    fetchFuncionarios();
  }, [clinica]);

  const fetchFuncionarios = async () => {
    if (!clinica?.id || clinica.id === 'temp-id') return;
    
    try {
      const { data, error } = await supabase
        .from('funcionarios')
        .select('*')
        .eq('clinica_id', clinica.id)
        .order('nome_completo');

      if (error) throw error;
      setFuncionarios(data || []);
    } catch (error) {
      console.error('Erro ao buscar funcionários:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os funcionários.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (funcionario: Funcionario) => {
    setSelectedFuncionario(funcionario);
    setModalOpen(true);
  };

  const handleDelete = (funcionario: Funcionario) => {
    setFuncionarioToDelete(funcionario);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!funcionarioToDelete) return;

    try {
      const { error } = await supabase
        .from('funcionarios')
        .delete()
        .eq('id', funcionarioToDelete.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Funcionário excluído com sucesso.",
      });

      fetchFuncionarios();
    } catch (error) {
      console.error('Erro ao excluir funcionário:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o funcionário.",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setFuncionarioToDelete(null);
    }
  };

  const handleModalClose = async () => {
    setModalOpen(false);
    setSelectedFuncionario(null);
    fetchFuncionarios();
  };

  const handleNovoFuncionario = () => {
    setModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Carregando funcionários...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Funcionários</h1>
            <p className="text-gray-600">Gerencie os funcionários da sua clínica</p>
          </div>
          <Button onClick={handleNovoFuncionario}>
            <UserPlus className="mr-2 h-4 w-4" />
            Novo Funcionário
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Lista de Funcionários</span>
          </CardTitle>
          <CardDescription>{funcionarios.length} funcionário(s) cadastrado(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {funcionarios.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Nenhum funcionário cadastrado
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Comece adicionando o primeiro funcionário da clínica.
              </p>
              <Button onClick={() => setModalOpen(true)} className="flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>Adicionar Funcionário</span>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-white">Nome</th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-white">CPF</th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-white">Função</th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-white">Email</th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-white">Telefone</th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-white">Status</th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-white">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {funcionarios.map((funcionario) => (
                    <tr key={funcionario.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="p-3">
                        <div className="font-medium text-gray-900 dark:text-white">{funcionario.nome_completo}</div>
                      </td>
                      <td className="p-3 text-gray-600 dark:text-gray-300">{funcionario.cpf}</td>
                      <td className="p-3 text-gray-600 dark:text-gray-300">{funcionario.funcao}</td>
                      <td className="p-3 text-gray-600 dark:text-gray-300">{funcionario.email || '-'}</td>
                      <td className="p-3 text-gray-600 dark:text-gray-300">{funcionario.telefone || '-'}</td>
                      <td className="p-3">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          funcionario.ativo 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                        }`}>
                          {funcionario.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(funcionario)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(funcionario)} className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <FuncionarioModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalClose}
        funcionario={selectedFuncionario}
      />

      <DeleteConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Funcionário"
        description={`Tem certeza que deseja excluir o funcionário "${funcionarioToDelete?.nome_completo}"? Esta ação não pode ser desfeita.`}
      />
    </div>
  );
};

export default Funcionarios;