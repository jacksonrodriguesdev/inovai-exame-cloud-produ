
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { TrendingUp, Calendar, CreditCard, CheckCircle, Users, FileText } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface PaymentMetricsProps {
  assinatura?: {
    status?: 'ativa' | 'pendente' | 'vencida' | 'cancelada';
    valor?: number | null;
    valor_base?: number | null;
    percentual_desconto?: number | null;
    periodo_meses?: number | null;
    proximo_pagamento?: string | null;
    dias_restantes?: number | null; // novo campo para contagem regressiva
  } | null;
  examesConsumidos?: number;
  limiteExames?: number;
  funcionariosAtivos?: number;
  limiteFuncionarios?: number;
}

const PaymentMetrics = ({ assinatura, examesConsumidos, limiteExames, funcionariosAtivos, limiteFuncionarios }: PaymentMetricsProps) => {
  const calcularEconomiaTotal = () => {
    if (!assinatura) return 0;
    const valorOriginalPeriodo = (assinatura.valor_base || 0) * (assinatura.periodo_meses || 1);
    const atual = assinatura.valor || 0;
    return Math.max(0, valorOriginalPeriodo - atual);
  };

  const calcularProximoVencimento = () => {
    if (!assinatura?.proximo_pagamento) return 'N/A';
    return new Date(assinatura.proximo_pagamento).toLocaleDateString('pt-BR');
  };

  const formatarPeriodo = (meses: number) => {
    if (meses === 1) return 'Mensal';
    if (meses === 3) return 'Trimestral';
    if (meses === 6) return 'Semestral';
    if (meses === 12) return 'Anual';
    return `${meses} meses`;
  };

  const getStatusText = () => {
    if (!assinatura) return 'Inativa';
    switch (assinatura.status) {
      case 'ativa':
        return 'Ativa';
      case 'vencida':
        return 'Vencida';
      case 'pendente':
        return 'Pendente';
      case 'cancelada':
        return 'Cancelada';
      default:
        return 'Inativa';
    }
  };

  const getStatusColor = () => {
    if (!assinatura) return 'text-red-800';
    switch (assinatura.status) {
      case 'ativa':
        return 'text-green-800';
      case 'vencida':
        return 'text-red-800';
      case 'pendente':
        return 'text-yellow-800';
      case 'cancelada':
        return 'text-gray-800';
      default:
        return 'text-red-800';
    }
  };

  const valorAtual = assinatura?.valor || 0;
  const valorOriginalPeriodo = (assinatura?.valor_base || 0) * (assinatura?.periodo_meses || 1);
  const desconto = assinatura?.percentual_desconto || 0;

  // Cálculo de dias restantes e barra de progresso do ciclo
  const calcularDiasRestantes = () => {
    if (typeof assinatura?.dias_restantes === 'number') return assinatura.dias_restantes!;
    if (assinatura?.proximo_pagamento) {
      const hoje = new Date();
      const proximo = new Date(assinatura.proximo_pagamento);
      const diffMs = proximo.getTime() - hoje.getTime();
      const diffDias = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      return Math.max(0, diffDias);
    }
    return null;
  };

  const diasRestantes = calcularDiasRestantes();
  const totalDiasCiclo = Math.max(1, (assinatura?.periodo_meses || 1) * 30);
  const percentualRestante = diasRestantes != null
    ? Math.min(100, Math.max(0, Math.round((diasRestantes / totalDiasCiclo) * 100)))
    : 0;

  return (
    <div className="space-y-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              {desconto > 0 ? 'Economia no Período' : 'Valor do Período'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-800">
              {desconto > 0 ? formatCurrency(calcularEconomiaTotal()) : formatCurrency(valorAtual)}
            </div>
            <p className="text-xs text-green-600 mt-1">
              {desconto > 0
                ? `${desconto}% de desconto sobre ${formatCurrency(valorOriginalPeriodo)}`
                : 'Valor total do período atual'}
            </p>
          </CardContent>
        </Card>

        {/* Próximo Vencimento + Restam X dias + Barra */}
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Próximo Vencimento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-800">
              {calcularProximoVencimento()}
              {typeof diasRestantes === 'number' && (
                <span className="ml-2 text-lg text-blue-700">• Restam {diasRestantes} dias</span>
              )}
            </div>
            <div className="h-2 bg-blue-200 rounded mt-2">
              <div
                className="h-2 bg-blue-600 rounded"
                style={{ width: `${percentualRestante}%` }}
              />
            </div>
            <p className="text-xs text-blue-600 mt-1">
              {assinatura ? 'Contagem regressiva do ciclo' : 'Sem assinatura ativa'}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Plano Atual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-800">
              {assinatura ? formatarPeriodo(assinatura.periodo_meses || 1) : 'Nenhum'}
            </div>
            <p className="text-xs text-purple-600 mt-1">
              {formatCurrency(valorAtual)} por período{desconto > 0 ? ` • ${desconto}% OFF` : ''}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-700 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Status da Conta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getStatusColor()}`}>
              {getStatusText()}
            </div>
            <p className="text-xs text-yellow-600 mt-1">
              {assinatura?.status === 'ativa' ? 'Tudo funcionando' : 'Ação pode ser necessária'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-indigo-700 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Exames no ciclo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-indigo-800">
              {(examesConsumidos ?? 0)} de {(limiteExames ?? 0)}
            </div>
            <div className="h-2 bg-indigo-200 rounded mt-2">
              <div
                className="h-2 bg-indigo-600 rounded"
                style={{
                  width: `${Math.min(100, ((examesConsumidos ?? 0) / Math.max(1, (limiteExames ?? 0))) * 100)}%`,
                }}
              />
            </div>
            <p className="text-xs text-indigo-700 mt-2">
              Consumo de upload de exames neste ciclo
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-rose-700 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Funcionários ativos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-rose-800">
              {(funcionariosAtivos ?? 0)} de {(limiteFuncionarios ?? 0)}
            </div>
            <div className="h-2 bg-rose-200 rounded mt-2">
              <div
                className="h-2 bg-rose-600 rounded"
                style={{
                  width: `${Math.min(100, ((funcionariosAtivos ?? 0) / Math.max(1, (limiteFuncionarios ?? 0))) * 100)}%`,
                }}
              />
            </div>
            <p className="text-xs text-rose-700 mt-2">
              Total de funcionários ativos em relação ao limite do plano
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentMetrics;
