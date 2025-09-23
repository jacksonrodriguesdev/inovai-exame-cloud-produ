
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Banknote, AlertCircle, CheckCircle, Activity, Users, FileText } from "lucide-react";

interface PaymentStatusBadgeProps {
  // Uso legado (exame)
  valorExame?: number;
  valorPago?: number;
  statusPagamento?: string;

  // Uso assinatura
  assinaturaStatus?: 'ativa' | 'pendente' | 'vencida' | 'cancelada';
  examesConsumidos?: number;
  limiteExames?: number;
  funcionariosAtivos?: number;
  limiteFuncionarios?: number;

  size?: 'sm' | 'default';
}

const PaymentStatusBadge = ({
  valorExame,
  valorPago,
  statusPagamento,
  assinaturaStatus,
  examesConsumidos,
  limiteExames,
  funcionariosAtivos,
  limiteFuncionarios,
  size = 'sm'
}: PaymentStatusBadgeProps) => {
  const valorDevido = Math.max(0, (valorExame || 0) - (valorPago || 0));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getStatusInfo = () => {
    // Prioriza status da assinatura se existir
    if (assinaturaStatus) {
      switch (assinaturaStatus) {
        case 'ativa':
          return { label: 'ATIVA', color: 'bg-green-100 text-green-800 border-green-300', icon: <CheckCircle className="h-3 w-3" /> };
        case 'pendente':
          return { label: 'PENDENTE', color: 'bg-yellow-100 text-yellow-800 border-yellow-300', icon: <AlertCircle className="h-3 w-3" /> };
        case 'vencida':
          return { label: 'VENCIDA', color: 'bg-red-100 text-red-800 border-red-300', icon: <AlertCircle className="h-3 w-3" /> };
        case 'cancelada':
          return { label: 'CANCELADA', color: 'bg-gray-100 text-gray-800 border-gray-300', icon: <AlertCircle className="h-3 w-3" /> };
        default:
          return { label: 'DESCONHECIDO', color: 'bg-gray-100 text-gray-800 border-gray-300', icon: <AlertCircle className="h-3 w-3" /> };
      }
    }

    // Fallback para lógica de pagamento de exame
    if (valorDevido === 0 && (valorPago || 0) > 0) {
      return { label: 'PAGO', color: 'bg-green-100 text-green-800 border-green-300', icon: <CheckCircle className="h-3 w-3" /> };
    } else if ((valorPago || 0) > 0 && valorDevido > 0) {
      return { label: 'PARCIAL', color: 'bg-yellow-100 text-yellow-800 border-yellow-300', icon: <AlertCircle className="h-3 w-3" /> };
    } else {
      return { label: 'PENDENTE', color: 'bg-red-100 text-red-800 border-red-300', icon: <Banknote className="h-3 w-3" /> };
    }
  };

  const statusInfo = getStatusInfo();

  const examesPerc = Math.min(100, ((examesConsumidos ?? 0) / Math.max(1, (limiteExames ?? 0))) * 100);
  const funcPerc = Math.min(100, ((funcionariosAtivos ?? 0) / Math.max(1, (limiteFuncionarios ?? 0))) * 100);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 space-y-3 w-full">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <Activity className="h-4 w-4" />
        {assinaturaStatus ? 'Status da Assinatura' : 'Informações Financeiras'}
      </div>

      {assinaturaStatus ? (
        <div className={`px-2 py-1 rounded-full text-xs font-semibold border inline-flex items-center gap-1 ${statusInfo.color}`}>
          {statusInfo.icon}
          {statusInfo.label}
        </div>
      ) : (
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-600">Valor:</span>
            <span className="font-medium">{formatCurrency(valorExame || 0)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Pago:</span>
            <span className="font-medium text-green-600">{formatCurrency(valorPago || 0)}</span>
          </div>
          {valorDevido > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Devido:</span>
              <span className="font-medium text-red-600">{formatCurrency(valorDevido)}</span>
            </div>
          )}
          <div className={`px-2 py-1 rounded-full text-xs font-semibold border mt-2 inline-flex items-center gap-1 ${statusInfo.color}`}>
            {statusInfo.icon}
            {statusInfo.label}
          </div>
        </div>
      )}

      {(typeof examesConsumidos !== 'undefined' || typeof funcionariosAtivos !== 'undefined') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <div className="flex items-center gap-1 font-medium text-gray-700 mb-1">
              <FileText className="h-3 w-3" /> Exames no ciclo
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-600">Consumo</span>
              <span className="font-medium">{(examesConsumidos ?? 0)} / {(limiteExames ?? 0)}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded">
              <div className="h-2 bg-blue-600 rounded" style={{ width: `${examesPerc}%` }} />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 font-medium text-gray-700 mb-1">
              <Users className="h-3 w-3" /> Funcionários ativos
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-600">Ativos</span>
              <span className="font-medium">{(funcionariosAtivos ?? 0)} / {(limiteFuncionarios ?? 0)}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded">
              <div className="h-2 bg-rose-600 rounded" style={{ width: `${funcPerc}%` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentStatusBadge;
