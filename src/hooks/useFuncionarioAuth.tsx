import { useState, useEffect, createContext, useContext } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import bcrypt from "bcryptjs";

interface FuncionarioAuthState {
  isAuthenticated: boolean;
  funcionarioId: string | null;
  loading: boolean;
}

const FuncionarioAuthContext = createContext<any>(null);

export const FuncionarioAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<FuncionarioAuthState>({
    isAuthenticated: false,
    funcionarioId: null,
    loading: true,
  });
  const { toast } = useToast();

  type FuncionarioRecord = {
    id: string;
    email: string | null;
    senha_hash: string;
    nome_completo: string;
    ativo: boolean;
  };

  const login = async (email: string, senha: string) => {
    try {
      const { data, error } = await supabase
        .from("funcionarios")
        .select("id, email, senha_hash, nome_completo, ativo")
        .eq("email", email.trim().toLowerCase())
        .single();

      const funcData = data as FuncionarioRecord | null;

      if (error || !funcData) {
        toast({ title: "Erro de login", description: "Email ou senha incorretos", variant: "destructive" });
        return { success: false };
      }

      if (!funcData.ativo) {
        toast({ title: "Acesso negado", description: "Funcionário inativo", variant: "destructive" });
        return { success: false };
      }

      const senhaCorreta = await bcrypt.compare(senha, funcData.senha_hash);
      if (!senhaCorreta) {
        toast({ title: "Erro de login", description: "Email ou senha incorretos", variant: "destructive" });
        return { success: false };
      }

      localStorage.setItem("funcionario_logged", "true");
      localStorage.setItem("funcionario_id", funcData.id);

      setAuthState({ isAuthenticated: true, funcionarioId: funcData.id, loading: false });

      toast({ title: "Login realizado", description: `Bem-vindo, ${funcData.nome_completo}!` });
      return { success: true };
    } catch (err) {
      console.error(err);
      toast({ title: "Erro", description: "Erro interno do sistema", variant: "destructive" });
      return { success: false };
    }
  };

  const logout = () => {
    localStorage.removeItem("funcionario_logged");
    localStorage.removeItem("funcionario_id");
    setAuthState({ isAuthenticated: false, funcionarioId: null, loading: false });
  };

  useEffect(() => {
    const logged = localStorage.getItem("funcionario_logged");
    const funcionarioId = localStorage.getItem("funcionario_id");
    if (logged && funcionarioId) {
      setAuthState({ isAuthenticated: true, funcionarioId, loading: false });
    } else {
      setAuthState({ isAuthenticated: false, funcionarioId: null, loading: false });
    }
  }, []);

  return (
    <FuncionarioAuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </FuncionarioAuthContext.Provider>
  );
};

export const useFuncionarioAuth = () => useContext(FuncionarioAuthContext);