
import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useClinica } from "@/hooks/useClinica";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { getPatientAvatar } from "@/utils/getPatientAvatar";

const getGenderColor = (genero: string | null): string => {
  if (!genero) return "bg-gray-300";
  if (genero.toLowerCase() === "masculino") return "bg-blue-400";
  if (genero.toLowerCase() === "feminino") return "bg-pink-300";
  if (genero.toLowerCase() === "outro") return "bg-green-400";
  return "bg-gray-300";
};

const UltimosPacientes = () => {
  const { CLINICA_ID } = useClinica();
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPacientes = async () => {
      setLoading(true);
      if (!CLINICA_ID) {
        setPacientes([]);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("pacientes")
        .select("id, nome, created_at, idade, genero, cidade, foto_perfil_url")
        .eq("clinica_id", CLINICA_ID)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) {
        setPacientes([]);
      } else {
        setPacientes(data || []);
      }
      setLoading(false);
    };
    fetchPacientes();
  }, [CLINICA_ID]);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-0 mb-4 border border-blue-100 dark:border-blue-900 transition">
      <div className="flex items-center gap-2 px-6 pt-5 pb-3 border-b dark:border-blue-800">
        <User className="h-5 w-5 text-blue-700" />
        <h3 className="font-bold text-blue-700 text-base leading-none">
          Últimos 10 Pacientes
        </h3>
      </div>
      <div className="p-0">
        {loading ? (
          <div className="animate-pulse text-sm text-gray-400 p-6">Carregando...</div>
        ) : pacientes.length === 0 ? (
          <div className="text-xs text-gray-400 p-6">Nenhum paciente encontrado.</div>
        ) : (
          <ul className="divide-y divide-blue-50 dark:divide-blue-950">
            {pacientes.map((paciente, i) => (
              <li
                key={paciente.id}
                className={`
                  group flex items-start gap-3 px-4 py-3 sm:px-6 transition
                  hover:bg-blue-50 dark:hover:bg-blue-950/60
                  relative`}
              >
                <div className="flex-shrink-0 relative">
                  <Avatar className={"w-10 h-10 rounded-xl shadow " + getGenderColor(paciente.genero)}>
                    <AvatarImage
                      src={getPatientAvatar({
                        foto_perfil_url: paciente.foto_perfil_url,
                        genero: paciente.genero,
                        nome: paciente.nome
                      })}
                      alt={paciente.nome}
                      className="object-cover"
                    />
                    <AvatarFallback>
                      <User className="h-6 w-6 text-white" />
                    </AvatarFallback>
                    {i === 0 && (
                      <span
                        title="Novo!"
                        className="absolute -top-2 -right-2 bg-yellow-300 text-yellow-800 rounded-full px-1.5 py-0.5 text-[10px] font-bold shadow border dark:border-yellow-400"
                      >
                        Novo
                      </span>
                    )}
                  </Avatar>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {paciente.nome}
                    </span>
                    {paciente.genero && (
                      <span
                        className="px-2 rounded-full text-xs font-medium"
                        style={{
                          background: paciente.genero?.toLowerCase() === "masculino" ? "#DBEAFE" :
                            paciente.genero?.toLowerCase() === "feminino" ? "#FCE7F3" : "#DCFCE7",
                          color: paciente.genero?.toLowerCase() === "masculino" ? "#1E40AF" :
                            paciente.genero?.toLowerCase() === "feminino" ? "#BE185D" : "#166534"
                        }}
                      >
                        {paciente.genero}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs mt-0.5 text-gray-500 dark:text-gray-400">
                    {paciente.idade ? <span>{paciente.idade} anos</span> : null}
                    {paciente.cidade ? <span className="truncate">· {paciente.cidade}</span> : null}
                  </div>
                </div>
                <div className="flex flex-col items-end min-w-[72px] ml-2">
                  <span className="text-xs text-gray-400 font-medium">
                    {new Date(paciente.created_at).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                    })}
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
export default UltimosPacientes;
