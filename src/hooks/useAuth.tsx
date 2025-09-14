
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import bcrypt from 'bcryptjs';
import { CLINICA_ID } from '@/hooks/useClinica';

interface AuthState {
  isAuthenticated: boolean;
  clinicaEmail: string | null;
  clinicaId: string | null;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    clinicaEmail: null,
    clinicaId: null
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const clinicaLoggedIn = localStorage.getItem('clinica_logged');
    const clinicaEmail = localStorage.getItem('clinica_email');
    const clinicaId = localStorage.getItem('clinica_id');
    
    if (clinicaLoggedIn === 'true' && clinicaEmail && clinicaId) {
      setAuthState({
        isAuthenticated: true,
        clinicaEmail,
        clinicaId
      });
    }
    setLoading(false);
  };

  const login = async (email: string, password: string) => {
    try {
      console.log('[Auth] Iniciando login...');
      console.log('[Auth] CLINICA_ID alvo:', CLINICA_ID);

      const { data: central, error } = await supabase
        .from('clinica_central')
        .select('clinica_id, email, senha_hash, nome, telefone')
        .eq('clinica_id', CLINICA_ID)
        .maybeSingle();

      console.log('[Auth] Resultado clinica_central:', central, 'erro:', error);

      if (error) {
        console.error('[Auth] Erro ao buscar clinica_central:', error);
        toast({
          title: "Erro",
          description: "Não foi possível verificar as credenciais da clínica.",
          variant: "destructive"
        });
        return { success: false };
      }

      if (!central) {
        console.warn('[Auth] Nenhum registro encontrado em clinica_central.');
        toast({
          title: "Configuração ausente",
          description: "Configure os dados de acesso na página Configurações da Clínica.",
          variant: "destructive"
        });
        return { success: false };
      }

      const emailFornecido = (email ?? '').trim().toLowerCase();
      const emailConfigurado = (central.email ?? '').trim().toLowerCase();
      console.log('[Auth] Email fornecido:', emailFornecido, '| Email configurado:', emailConfigurado);

      if (emailFornecido !== emailConfigurado) {
        toast({
          title: "Email incorreto",
          description: `Use o email configurado: ${central.email}`,
          variant: "destructive"
        });
        return { success: false };
      }

      const senhaDigitada = (password ?? '').trim();
      const hash = central.senha_hash ?? '';
      console.log('[Auth] Hash presente?', !!hash, '| Prefixo do hash:', hash.slice(0, 7));
      const senhaOk = await bcrypt.compare(senhaDigitada, hash);
      console.log('[Auth] bcrypt.compare ->', senhaOk);

      if (!senhaOk) {
        toast({
          title: "Senha incorreta",
          description: "A senha fornecida está incorreta. Se esqueceu, defina uma Nova Senha nas Configurações.",
          variant: "destructive"
        });
        return { success: false };
      }

      localStorage.setItem('clinica_logged', 'true');
      localStorage.setItem('clinica_email', email);
      localStorage.setItem('clinica_id', CLINICA_ID);

      setAuthState({
        isAuthenticated: true,
        clinicaEmail: email,
        clinicaId: CLINICA_ID
      });

      toast({
        title: "Login realizado com sucesso!",
        description: "Bem-vindo ao dashboard da clínica!",
      });

      return { success: true };
    } catch (err) {
      console.error('[Auth] Erro no login:', err);
      toast({
        title: "Erro",
        description: "Erro interno do sistema. Tente novamente.",
        variant: "destructive"
      });
      return { success: false };
    }
  };

  const logout = () => {
    localStorage.removeItem('clinica_logged');
    localStorage.removeItem('clinica_email');
    localStorage.removeItem('clinica_id');
    
    setAuthState({
      isAuthenticated: false,
      clinicaEmail: null,
      clinicaId: null
    });

    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso",
    });
  };

  return {
    ...authState,
    loading,
    login,
    logout,
    checkAuthStatus
  };
};
