import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import bcrypt from 'bcryptjs';

interface PacienteAuthState {
  isAuthenticated: boolean;
  pacienteId: string | null;
  pacienteEmail: string | null;
  loading: boolean;
}

interface PacienteAuthContextType extends PacienteAuthState {
  login: (email: string, senha: string) => Promise<{ success: boolean }>;
  logout: () => void;
  checkAuthStatus: () => void;
}

const PacienteAuthContext = createContext<PacienteAuthContextType | undefined>(undefined);

// Dentro da função export const usePacienteAuth = () => { ... }
export const usePacienteAuth = () => {
  const [authState, setAuthState] = useState<PacienteAuthState>({
    isAuthenticated: false,
    pacienteId: null,
    pacienteEmail: null,
    loading: true
  });
  const { toast } = useToast();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const pacienteLoggedIn = localStorage.getItem('paciente_logged');
    const pacienteEmail = localStorage.getItem('paciente_email');
    const pacienteId = localStorage.getItem('paciente_id');
    
    if (pacienteLoggedIn === 'true' && pacienteEmail && pacienteId) {
      setAuthState({
        isAuthenticated: true,
        pacienteEmail,
        pacienteId,
        loading: false
      });
    } else {
      setAuthState({
        isAuthenticated: false,
        pacienteEmail: null,
        pacienteId: null,
        loading: false
      });
    }
  };

  const login = async (email: string, senha: string) => {
    try {
      type PacienteRecord = {
        id: string;
        email: string | null;
        senha_hash: string;
        nome: string;
      };

      const { data, error } = await supabase
        .from('pacientes')
        .select('id, email, senha_hash, nome')
        .eq('email', email.trim().toLowerCase())
        .single();

      const pacData = data as PacienteRecord | null;

      if (error || !pacData) {
        toast({ title: "Erro de login", description: "Email ou senha incorretos", variant: "destructive" });
        return { success: false };
      }

      const senhaCorreta = await bcrypt.compare(senha, pacData.senha_hash);
      if (!senhaCorreta) {
        toast({ title: "Erro de login", description: "Email ou senha incorretos", variant: "destructive" });
        return { success: false };
      }

      localStorage.setItem('paciente_logged', 'true');
      localStorage.setItem('paciente_email', email.trim().toLowerCase());
      localStorage.setItem('paciente_id', pacData.id);

      setAuthState({
        isAuthenticated: true,
        pacienteEmail: email.trim().toLowerCase(),
        pacienteId: pacData.id,
        loading: false
      });

      toast({ title: "Login realizado com sucesso!", description: `Bem-vindo, ${pacData.nome}!` });
      return { success: true };
    } catch (error) {
      console.error('Erro no login do paciente:', error);
      toast({ title: "Erro", description: "Erro interno do sistema. Tente novamente.", variant: "destructive" });
      return { success: false };
    }
  };

  const logout = () => {
    localStorage.removeItem('paciente_logged');
    localStorage.removeItem('paciente_email');
    localStorage.removeItem('paciente_id');
    
    setAuthState({
      isAuthenticated: false,
      pacienteEmail: null,
      pacienteId: null,
      loading: false
    });

    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso",
    });
  };

  return {
    ...authState,
    login,
    logout,
    checkAuthStatus
  };
};

export const PacienteAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const auth = usePacienteAuth();
  return (
    <PacienteAuthContext.Provider value={auth}>
      {children}
    </PacienteAuthContext.Provider>
  );
};

export const usePacienteAuthContext = () => {
  const context = useContext(PacienteAuthContext);
  if (context === undefined) {
    throw new Error('usePacienteAuthContext must be used within a PacienteAuthProvider');
  }
  return context;
};