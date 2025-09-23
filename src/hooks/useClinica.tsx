import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Clinica {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  endereco?: string;
  subdominio?: string;
  foto_perfil_url?: string;
  user_id?: string;
  created_at: string;
  updated_at: string;
}

// UUID FIXO DA ÚNICA CLÍNICA DO SISTEMA
export const CLINICA_ID = '00000000-0000-0000-0000-000000000001';

export const useClinica = () => {
  const [clinica, setClinica] = useState<Clinica | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchClinica = async () => {
    try {
      setLoading(true);
      
      // Verificar se existe sessão ativa
      const clinicaLoggedIn = localStorage.getItem('clinica_logged');
      
      if (clinicaLoggedIn !== 'true') {
        console.log('Nenhuma sessão ativa encontrada');
        setClinica(null);
        setLoading(false);
        return;
      }

      console.log('Buscando clínica única do sistema com UUID fixo:', CLINICA_ID);

      // Buscar a única clínica do sistema pelo UUID fixo
      let { data, error } = await supabase
        .from('clinicas')
        .select('*')
        .eq('id', CLINICA_ID)
        .single();

      if (error && error.code === 'PGRST116') {
        // Se não existe, criar a única clínica do sistema com UUID fixo
        console.log('Clínica não existe, criando com UUID fixo...');
        
        const { data: newClinica, error: createError } = await supabase
          .from('clinicas')
          .insert({
            id: CLINICA_ID,
            nome: 'Clínica Jackson',
            email: 'jackson@gmail.com',
            telefone: '(11) 99999-9999',
            endereco: 'Rua da Clínica, 123 - São Paulo, SP'
          })
          .select()
          .single();

        if (createError) {
          console.error('Erro ao criar clínica:', createError);
          throw createError;
        }
        
        data = newClinica;
        console.log('Clínica criada com UUID fixo:', data);
      } else if (error) {
        console.error('Erro ao buscar clínica:', error);
        throw error;
      }

      console.log('Clínica encontrada:', data);
      const clinicaData = data as unknown as Clinica;
      setClinica(clinicaData);
      
      // Sempre salvar o UUID fixo no localStorage
      localStorage.setItem('clinica_id', CLINICA_ID);
      
    } catch (error: any) {
      console.error('Erro ao buscar clínica:', error);
      setClinica(null);
      toast({
        title: "Erro",
        description: "Erro ao carregar dados da clínica",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateClinica = async (dados: Partial<Clinica>) => {
    try {
      console.log('=== INÍCIO ATUALIZAÇÃO CLÍNICA ===');
      console.log('UUID fixo da clínica:', CLINICA_ID);
      console.log('Dados para atualizar:', dados);

      // SEMPRE atualizar usando o UUID fixo, NUNCA criar novo registro
      const { data, error } = await supabase
        .from('clinicas')
        .update({
          ...dados,
          updated_at: new Date().toISOString()
        })
        .eq('id', CLINICA_ID)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar clínica:', error);
        throw error;
      }
      
      console.log('Clínica atualizada com sucesso:', data);
      // Corrige: usar o retorno 'data' em vez de 'updatedClinica' (inexistente)
      setClinica(data as Clinica);
      console.log('UUID da clínica atualizada:', (data as any)?.id);
      console.log('=== FIM ATUALIZAÇÃO CLÍNICA ===');
      
      toast({
        title: "Sucesso!",
        description: "Dados da clínica atualizados com sucesso.",
      });
      
      return { success: true };
    } catch (error: any) {
      console.error('Erro ao atualizar clínica:', error);
      toast({
        title: "Erro",
        description: "Erro ao atualizar dados da clínica",
        variant: "destructive"
      });
      return { success: false };
    }
  };

  useEffect(() => {
    fetchClinica();
  }, []);

  return {
    clinica,
    loading,
    updateClinica,
    refetch: fetchClinica,
    CLINICA_ID // Exportar o UUID fixo para uso em outros componentes
  };
};
