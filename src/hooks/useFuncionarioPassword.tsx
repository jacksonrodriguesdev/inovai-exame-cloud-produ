import { useState } from "react";
import bcrypt from "bcryptjs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useFuncionarioPassword = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const atualizarSenhaFuncionario = async (
    funcionarioId: string,
    senhaPlana: string
  ) => {
    setLoading(true);
    try {
      const hash = await bcrypt.hash(senhaPlana, 10);

      const { error } = await supabase
        .from("funcionarios")
        .update({ senha_hash?: hash })
        .eq("id", funcionarioId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error("Erro ao atualizar senha do funcionário:", error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar a senha do funcionário.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const verificarSenha = async (senhaPlana: string, hashArmazenado: string) => {
    return await bcrypt.compare(senhaPlana, hashArmazenado);
  };

  return {
    atualizarSenhaFuncionario,
    verificarSenha,
    loading,
  };
};

export type UseFuncionarioPasswordReturn = ReturnType<typeof useFuncionarioPassword>;