import { useCallback, useEffect, useState } from "react";

type UseTenantIdReturn = {
  clinicaId: string | null;
  isValid: boolean;
  loading: boolean;
  refresh: () => void;
};

/**
 * Hook para obter o ID da clínica (tenant) com base no estado de autenticação da clínica.
 * - Considera a sessão da clínica via localStorage ('clinica_logged' e 'clinica_id')
 * - Retorna clinicaId e isValid para uso direto em páginas protegidas da clínica
 */
export const useTenantId = (): UseTenantIdReturn => {
  const [clinicaId, setClinicaId] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const compute = useCallback(() => {
    const clinicaLoggedIn = localStorage.getItem("clinica_logged");
    const storedClinicaId = localStorage.getItem("clinica_id");

    const valid = clinicaLoggedIn === "true" && !!storedClinicaId;

    setClinicaId(storedClinicaId ?? null);
    setIsValid(valid);
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    try {
      compute();
    } finally {
      setLoading(false);
    }
  }, [compute]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { clinicaId, isValid, loading, refresh };
};