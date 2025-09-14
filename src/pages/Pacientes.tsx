import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Search, UserPlus } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import PatientModal from "@/components/PatientModal";
import PatientCard from "@/components/PatientCard";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import { useClinica } from '@/hooks/useClinica';
import { SINGLE_CLINIC_ID } from '@/config/singleTenant';

interface Patient {
  id: string;
  nome: string;
  cpf: string;
  data_nascimento?: string;
  sexo?: string;
  email?: string;
  telefone?: string;
  clinica_id: string;
}

const Pacientes = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, patient: null });
  const [isDeleting, setIsDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { CLINICA_ID, loading: clinicaLoading } = useClinica();

  const fetchPatients = useCallback(async () => {
    // Garante que temos uma clínica para filtrar: usa o .env antes, senão o UUID fixo do hook
    const resolvedClinicaId = SINGLE_CLINIC_ID ?? CLINICA_ID;
    if (!resolvedClinicaId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('pacientes')
      .select('id, clinica_id, nome, cpf, email, telefone, data_nascimento, created_at, updated_at') // removido endereco_completo
      .eq('clinica_id', resolvedClinicaId)
      .order('nome');

    if (error) {
      toast({ title: "Erro ao carregar pacientes", description: error.message, variant: "destructive" });
      setPatients([]);
      setLoading(false);
      return;
    }

    setPatients(data || []);
    setLoading(false);
  }, [CLINICA_ID, toast]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  // Adiciona a função ausente para confirmar e executar a exclusão
  const handleDeletePatient = useCallback(async () => {
    if (!deleteDialog.patient) return;
    setIsDeleting(true);
    const { error } = await supabase
      .from('pacientes')
      .delete()
      .eq('id', deleteDialog.patient.id);

    if (error) {
      toast({ title: "Erro", description: "Erro ao excluir paciente", variant: "destructive" });
    } else {
      toast({ title: "Paciente excluído com sucesso!" });
    }

    await fetchPatients();
    setDeleteDialog({ open: false, patient: null });
    setIsDeleting(false);
  }, [deleteDialog.patient, fetchPatients, toast]);

  const filteredPatients = patients.filter(p => {
    const nomeOk = (p.nome || '').toLowerCase().includes(searchTerm.toLowerCase());
    const cpfOk = (p.cpf || '').includes(searchTerm);
    return nomeOk || cpfOk;
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input placeholder="Buscar por nome ou CPF..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
        </div>
        <Button onClick={() => { setSelectedPatient(null); setModalMode('create'); setIsModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700">
          <UserPlus className="h-4 w-4 mr-2" />Novo Paciente
        </Button>
      </div>

      <div className="space-y-3">
        {filteredPatients.map(p => (
          <PatientCard
            key={p.id}
            patient={p}
            onView={() => { setSelectedPatient(p); setModalMode('view'); setIsModalOpen(true); }}
            onEdit={() => { setSelectedPatient(p); setModalMode('edit'); setIsModalOpen(true); }}
            onDelete={() => setDeleteDialog({ open: true, patient: p })}
          />
        ))}
      </div>

      <PatientModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={fetchPatients} patient={selectedPatient} mode={modalMode} />
      <DeleteConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, patient: null })}
        onConfirm={handleDeletePatient}
        title="Confirmar Exclusão"
        description={`Tem certeza que deseja excluir o paciente "${deleteDialog.patient?.nome}"?`}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default Pacientes;