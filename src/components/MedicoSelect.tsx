import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useClinica } from '@/hooks/useClinica';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Medico {
  id: string;
  nome_completo: string;
  crm: string;
  especialidade: string;
}

interface MedicoSelectProps {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

export const MedicoSelect = ({ value, onValueChange, placeholder = "Selecione um médico" }: MedicoSelectProps) => {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [loading, setLoading] = useState(false);
  const { clinica } = useClinica();

  useEffect(() => {
    if (clinica?.id) {
      fetchMedicos();
    }
  }, [clinica?.id]);

  const fetchMedicos = async () => {
    if (!clinica?.id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('medicos')
        .select('id, nome_completo, crm, especialidade')
        .eq('clinica_id', clinica.id)
        .eq('ativo', true)
        .order('nome_completo');

      if (error) throw error;
      setMedicos(data || []);
    } catch (error) {
      console.error('Erro ao buscar médicos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Select value={value} onValueChange={onValueChange} disabled={loading}>
      <SelectTrigger>
        <SelectValue placeholder={loading ? "Carregando..." : placeholder} />
      </SelectTrigger>
      <SelectContent>
        {medicos.map((medico) => (
          <SelectItem key={medico.id} value={medico.nome_completo}>
            {medico.nome_completo} - {medico.crm} ({medico.especialidade})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default MedicoSelect;