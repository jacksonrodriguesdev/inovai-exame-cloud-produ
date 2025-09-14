import { useState, useCallback, useMemo, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { supabase } from '@/integrations/supabase/client';
import { useClinica } from '@/hooks/useClinica';
import { useTenantId } from '@/hooks/useTenantId';
import bcrypt from 'bcryptjs'; // novo
import { SINGLE_CLINIC_ID } from '../config/singleTenant';

interface PatientFormData {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  data_nascimento: string; // yyyy-mm-dd
  senha_acesso: string;
}

interface UsePatientFormProps {
  patient?: any;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
  onClose: () => void;
}

export const usePatientForm = ({ patient, mode = 'create', onSuccess, onClose }: UsePatientFormProps) => {
  const { toast } = useToast();
  const { clinicaId } = useTenantId();

  const createInitialData = useCallback((p?: any): PatientFormData => ({
    nome: p?.nome ?? '',
    cpf: p?.cpf ?? '',
    telefone: p?.telefone ?? '',
    email: p?.email ?? '',
    data_nascimento: p?.data_nascimento ?? '',
    senha_acesso: p?.senha_acesso ?? ''
  }), []);

  const initialData = useMemo(() => createInitialData(patient), [patient, createInitialData]);
  const [formData, setFormData] = useState<PatientFormData>(initialData);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFormData(createInitialData(patient));
  }, [patient, createInitialData]);

  const updateField = useCallback((field: keyof PatientFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    const resolvedClinicaId = SINGLE_CLINIC_ID ?? clinicaId ?? null;
    if (!resolvedClinicaId) {
      toast({
        title: 'Configuração ausente',
        description: 'Defina VITE_SINGLE_CLINIC_ID no .env para continuar.',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.nome || !formData.cpf) {
      toast({ title: "Erro", description: "Nome e CPF são obrigatórios", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = formData.email ? formData.email.trim().toLowerCase() : '';

      if (patient) {
        const updateData: any = {
          clinica_id: resolvedClinicaId,
          nome: formData.nome,
          cpf: formData.cpf,
          telefone: formData.telefone,
          data_nascimento: formData.data_nascimento,
          email: normalizedEmail,
          updated_at: new Date().toISOString(),
        };

        if (formData.senha_acesso && formData.senha_acesso.trim().length > 0) {
          const senhaHash = await bcrypt.hash(formData.senha_acesso.trim(), 10);
          updateData.senha_hash = senhaHash;
        }
        const { error } = await supabase
          .from('pacientes')
          .update(updateData)
          .eq('id', patient.id)
          .select()
          .single();
        if (error) throw error;
        toast({ title: "Paciente atualizado com sucesso!" });
      } else {
        if (!formData.senha_acesso || formData.senha_acesso.trim().length === 0) {
          throw new Error("Informe uma senha de acesso para o paciente");
        }

        const senhaHash = await bcrypt.hash(formData.senha_acesso.trim(), 10);
        const createData: any = {
          clinica_id: resolvedClinicaId,
          nome: formData.nome,
          cpf: formData.cpf,
          telefone: formData.telefone,
          data_nascimento: formData.data_nascimento,
          email: normalizedEmail,
          senha_hash: senhaHash,
          updated_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('pacientes')
          .insert(createData)
          .select()
          .single();
        if (error) throw error;
        toast({ title: "Paciente cadastrado com sucesso!" });
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Erro ao salvar paciente:', error);
      toast({ title: "Erro", description: error.message || "Erro ao salvar paciente", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [formData, clinicaId, patient, toast, onSuccess, onClose]);

  return { formData, loading, updateField, handleSubmit };
};