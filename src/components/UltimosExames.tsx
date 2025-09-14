
import { useEffect, useState } from "react";
import { FileText, Clock9, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useClinica } from "@/hooks/useClinica";

const colorByTipo = (tipo: string): string => {
  const t = tipo.toLowerCase();
  if (t.includes("raio")) return "bg-blue-100 text-blue-800";
  if (t.includes("ultra")) return "bg-green-100 text-green-800";
  if (t.includes("tomogra")) return "bg-purple-100 text-purple-800";
  if (t.includes("resson")) return "bg-yellow-100 text-yellow-800";
  return "bg-gray-100 text-gray-800";
};

const UltimosExames = () => {
  const { CLINICA_ID } = useClinica();
  const [exames, setExames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExames = async () => {
      setLoading(true);
      if (!CLINICA_ID) {
        setExames([]);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("exames")
        .select("id, tipo, data_exame, pacientes(nome)")
        .eq("clinica_id", CLINICA_ID)
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) {
        setExames([]);
      } else {
        setExames(data || []);
      }
      setLoading(false);
    };
    fetchExames();
  }, [CLINICA_ID]);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-0 mb-4 border border-green-100 dark:border-green-900 transition">
      <div className="flex items-center gap-2 px-6 pt-5 pb-3 border-b dark:border-green-900">
        <FileText className="h-5 w-5 text-green-700" />
        <h3 className="font-bold text-green-700 text-base leading-none">
          Últimos 5 Exames
        </h3>
      </div>
      <div className="p-0">
        {loading ? (
          <div className="animate-pulse text-sm text-gray-400 p-6">Carregando...</div>
        ) : exames.length === 0 ? (
          <div className="text-xs text-gray-400 p-6">Nenhum exame encontrado.</div>
        ) : (
          <ul className="divide-y divide-green-50 dark:divide-green-950">
            {exames.map((exame, i) => (
              <li
                key={exame.id}
                className={`
                  group flex items-start gap-3 px-4 py-3 sm:px-6 transition
                  hover:bg-green-50 dark:hover:bg-green-950/50
                  relative`}
              >
                <div className="flex-shrink-0">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-xl bg-green-200`}>
                    <FileText className="h-6 w-6 text-green-800" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {exame.tipo}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ml-1 ${colorByTipo(exame.tipo)}`}
                    >
                      {exame.tipo}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {exame.pacientes?.nome ? `Paciente: ${exame.pacientes.nome}` : "--"}
                  </span>
                </div>
                <div className="flex flex-col items-end min-w-[78px] ml-2">
                  <span className="text-xs text-gray-400 font-medium">
                    {exame.data_exame
                      ? new Date(exame.data_exame).toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                        })
                      : ""}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
export default UltimosExames;
