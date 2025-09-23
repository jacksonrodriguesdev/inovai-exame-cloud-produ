import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useClinica, CLINICA_ID } from "@/hooks/useClinica";
import { useAuth } from "@/hooks/useAuth";
import PaymentHeader from "@/components/PaymentHeader";
import PaymentMetrics from "@/components/PaymentMetrics";
import PaymentStatusBadge from "@/components/PaymentStatusBadge";
import { Loader2, CreditCard, Sparkles, BadgePercent, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Assinatura = {
  id: string;
  clinica_id: string;
  status: "ativa" | "pendente" | "vencida" | "cancelada";
  valor: number | null;
  valor_base: number | null;
  percentual_desconto: number | null;
  periodo_meses: number | null;
  proximo_pagamento: string | null;
  tipo_plano: string | null;
  dias_restantes: number | null;
  limite_funcionarios: number | null;
  limite_exames_mensais: number | null;
  exames_uploads_consumidos: number | null;
};

type PlanoBase = {
  id: string;
  nome: string;
  slug: string;
  valor_base: number;
  limite_funcionarios: number;
  limite_exames_mensais: number;
};

const Pagamentos: React.FC = () => {
  const DESCONTOS: Record<number, number> = { 1: 0, 3: 5, 6: 10, 12: 15 };

  const { clinica } = useClinica();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [assinatura, setAssinatura] = useState<Assinatura | null>(null);
  const [planosBase, setPlanosBase] = useState<PlanoBase[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<string | null>(null);
  const [funcionariosAtivos, setFuncionariosAtivos] = useState<number>(0);

  // carregar dados
  useEffect(() => {
    const carregar = async () => {
      setLoading(true);
      try {
        const { data: sub } = await supabase
          .from("assinaturas")
          .select("*")
          .eq("clinica_id", CLINICA_ID)
          .order("updated_at", { ascending: false })
          .limit(1)
          .single();

        setAssinatura(sub as Assinatura | null);

        // fallback: criar assinatura inicial
        if (!sub) {
          const { error: ensureErr } = await supabase.functions.invoke(
            "ensure-initial-basic-subscription",
            { body: { clinicaId: CLINICA_ID } }
          );

          if (!ensureErr) {
            const { data: sub2 } = await supabase
              .from("assinaturas")
              .select("*")
              .eq("clinica_id", CLINICA_ID)
              .order("updated_at", { ascending: false })
              .limit(1)
              .single();
            setAssinatura(sub2 as Assinatura | null);
          }
        }

        // funcionários ativos
        const { count } = await supabase
          .from("funcionarios")
          .select("id", { count: "exact", head: true })
          .eq("clinica_id", CLINICA_ID)
          .eq("ativo", true);

        setFuncionariosAtivos(count || 0);

        // planos ativos
        const { data: plans } = await supabase
          .from("planos_assinatura")
          .select("id, nome, slug, valor_base, limite_funcionarios, limite_exames_mensais")
          .eq("ativo", true)
          .order("valor_base", { ascending: true });

        setPlanosBase((plans || []) as PlanoBase[]);
      } finally {
        setLoading(false);
      }
    };

    carregar();
  }, []);

  // refresh após retorno do MP
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasReturn = params.get("success") || params.get("failure") || params.get("pending");
    if (hasReturn) {
      (async () => {
        const { data: sub } = await supabase
          .from("assinaturas")
          .select("*")
          .eq("clinica_id", CLINICA_ID)
          .order("updated_at", { ascending: false })
          .limit(1)
          .single();
        setAssinatura(sub as any);

        const url = new URL(window.location.href);
        url.search = "";
        window.history.replaceState({}, "", url.toString());
      })();
    }
  }, []);

  const planoBasicoDb = useMemo(() => planosBase.find((p) => p.slug === "basico"), [planosBase]);

  const efetivoValorBase = assinatura?.valor_base ?? planoBasicoDb?.valor_base ?? 300;
  const efetivoLimiteFuncionarios = assinatura?.limite_funcionarios ?? planoBasicoDb?.limite_funcionarios ?? 4;
  const efetivoLimiteExames = assinatura?.limite_exames_mensais ?? planoBasicoDb?.limite_exames_mensais ?? 100;
  const efetivoExamesConsumidos = assinatura?.exames_uploads_consumidos ?? 0;

  const assinaturaUi: Assinatura = assinatura || {
    id: "fallback",
    clinica_id: CLINICA_ID,
    status: "ativa",
    valor: efetivoValorBase,
    valor_base: efetivoValorBase,
    percentual_desconto: 0,
    periodo_meses: 1,
    proximo_pagamento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    tipo_plano: "basico",
    dias_restantes: 30,
    limite_funcionarios: efetivoLimiteFuncionarios,
    limite_exames_mensais: efetivoLimiteExames,
    exames_uploads_consumidos: efetivoExamesConsumidos,
  };

  const calcularTotalPeriodo = (valorMensal: number, meses: number) => {
    const desconto = DESCONTOS[meses] ?? 0;
    return Number(((valorMensal * meses) * (1 - desconto / 100)).toFixed(2));
  };

  // Dentro da função pagar()
  async function pagar(tipoPlano: string, periodoMeses: number) {
    setCreating(`${tipoPlano}-${periodoMeses}`);

    try {
      // Validação básica da clínica
      if (!clinica?.id) {
        toast({
          title: "Informações da clínica ausentes",
          description: "Não foi possível identificar a clínica. Tente recarregar a página.",
          variant: "destructive",
        });
        return;
      }

      // Normaliza o ambiente para o header x-env (test/production)
      const envRaw = (import.meta.env.VITE_MERCADOPAGO_ENV ?? "test").toLowerCase();
      const xEnv = envRaw === "production" ? "production" : "test";

      // Monta payload para a Edge Function
      const payload = {
        clinicaId: clinica.id,
        clinicaNome: clinica?.nome ?? "Clinica",
        clinicaEmail: clinica?.email ?? "assinatura@medsyspro.com",
        tipoPlano,
        periodoMeses,
      };

      // Chama a Edge Function para criar a preferência de pagamento
      const { data, error } = await supabase.functions.invoke("create-mercadopago-preference", {
        headers: { "x-env": xEnv },
        body: payload,
      });

      // Trata erros retornados pela função
      if (error) {
        console.error("[pagar] Edge invoke error:", error);
        toast({
          title: "Erro ao criar pagamento",
          description: error.message || "Falha ao enviar requisição para a Edge Function.",
          variant: "destructive",
        });
        return;
      }

      // Valida resposta
      if (!data || typeof (data as any).url !== "string") {
        console.error("[pagar] Resposta inválida da função:", data);
        toast({
          title: "Erro ao criar pagamento",
          description: "A função não retornou a URL de checkout do Mercado Pago.",
          variant: "destructive",
        });
        return;
      }

      // Redireciona para o Checkout Pro do Mercado Pago
      window.location.href = (data as any).url as string;
    } catch (err: any) {
      // Erros de rede/CORS (ex.: FunctionsFetchError) caem aqui
      console.error("[pagar] Exceção de rede/Edge:", err);
      const msg =
        typeof err?.message === "string"
          ? err.message
          : "Falha ao enviar requisição para a Edge Function (CORS/rede?).";

      toast({
        title: "Erro de rede",
        description: msg,
        variant: "destructive",
      });
    } finally {
      // Libera o estado do botão
      setCreating(null);
    }
  }

  const planoAtivoSlug = assinatura?.tipo_plano || "basico";

  return (
    <div className="p-6 space-y-6">
      <PaymentHeader clinicaName={clinica?.nome || "Clinica"} />

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="animate-spin" size={18} />
          Carregando informações de pagamento...
        </div>
      ) : (
        <>
          <PaymentMetrics
            assinatura={assinaturaUi}
            examesConsumidos={efetivoExamesConsumidos}
            limiteExames={efetivoLimiteExames}
            funcionariosAtivos={funcionariosAtivos}
            limiteFuncionarios={efetivoLimiteFuncionarios}
          />

          <div className="flex items-center">
            <PaymentStatusBadge
              assinaturaStatus={(assinatura?.status || "ativa") as any}
              examesConsumidos={efetivoExamesConsumidos}
              limiteExames={efetivoLimiteExames}
              funcionariosAtivos={funcionariosAtivos}
              limiteFuncionarios={efetivoLimiteFuncionarios}
            />
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <CreditCard size={18} /> Escolha seu plano e período
            </h2>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <BadgePercent size={16} className="text-green-600" />
              Descontos por período: 3m -5%, 6m -10%, 12m -15%.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {planosBase.map((plano) => {
              const ativo = plano.slug === planoAtivoSlug;
              return (
                <div
                  key={plano.id}
                  className={`relative rounded-xl border p-5 bg-card text-card-foreground shadow-sm transition-all ${
                    ativo ? "ring-2 ring-blue-500 border-blue-300" : "border-border hover:shadow-md"
                  }`}
                >
                  {ativo && (
                    <div className="absolute top-3 right-3 px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-semibold">
                      Plano ativo
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm text-muted-foreground">{plano.nome}</div>
                    <Sparkles className="h-4 w-4 text-yellow-500" />
                  </div>

                  <div className="text-3xl font-bold leading-tight">
                    R$ {plano.valor_base.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}{" "}
                    <span className="text-sm text-muted-foreground font-medium">/ mês</span>
                  </div>

                  <ul className="mt-3 text-sm text-muted-foreground space-y-1">
                    <li>• Até {plano.limite_funcionarios} funcionários</li>
                    <li>• {plano.limite_exames_mensais} exames/mês</li>
                    <li>• Suporte prioritário</li>
                    <li>
                      • Backup e segurança{" "}
                      <ShieldCheck className="inline h-3 w-3 text-emerald-600" />
                    </li>
                  </ul>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {[1, 3, 6, 12].map((meses) => {
                      const total = calcularTotalPeriodo(plano.valor_base, meses);
                      const busy = creating === `${plano.slug}-${meses}`;
                      const desconto = DESCONTOS[meses] ?? 0;

                      return (
                        <button
                          key={meses}
                          className={`relative w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-white ${
                            busy ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                          }`}
                          disabled={busy}
                          onClick={() => pagar(plano.slug, meses)}
                          title="Pagar com Mercado Pago"
                        >
                          {desconto > 0 && (
                            <span className="absolute -top-2 right-2 text-[10px] bg-green-100 text-green-700 border border-green-300 rounded-full px-2 py-[2px]">
                              {desconto}% OFF
                            </span>
                          )}
                          {busy ? <Loader2 className="animate-spin" size={16} /> : <CreditCard size={16} />}
                          {getPeriodoLabel(meses)}{" "}
                          • R$ {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

function getPeriodoLabel(meses: number): string {
  switch (meses) {
    case 1: return "Mensal";
    case 3: return "Trimestral";
    case 6: return "Semestral";
    case 12: return "Anual";
    default: return `${meses} meses`;
  }
}

export default Pagamentos;