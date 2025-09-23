import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Calendar, CheckCircle, Clock } from "lucide-react";

interface ExamsDashboardProps {
  exames: any[];
}

const ExamsDashboard = ({ exames }: ExamsDashboardProps) => {
  const todayStr = new Date().toLocaleDateString('pt-BR');

  const isHoje = (data: any) => {
    if (!data) return false;

    // Caso comum: string "YYYY-MM-DD" (sem hora)
    if (typeof data === 'string') {
      const m = data.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) {
        const y = parseInt(m[1], 10);
        const mo = parseInt(m[2], 10) - 1;
        const d = parseInt(m[3], 10);
        const localDate = new Date(y, mo, d); // cria como data local
        return localDate.toLocaleDateString('pt-BR') === todayStr;
      }
    }

    // Fallback: datas com hora/ISO
    const dt = new Date(data);
    return !isNaN(dt.getTime()) && dt.toLocaleDateString('pt-BR') === todayStr;
  };

  const stats = {
    total: exames.length,
    hoje: exames.filter(e => isHoje(e.data_exame)).length,
    pendentes: exames.filter(e => e.status === 'pendente').length,
    emAndamento: exames.filter(e => e.status === 'em_andamento').length,
    concluidos: exames.filter(e => e.status === 'concluido').length,
    cancelados: exames.filter(e => e.status === 'cancelado').length,
  };

  const dashboardCards = [
    {
      title: "Total de Exames",
      value: stats.total,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950"
    },
    {
      title: "Exames Hoje",
      value: stats.hoje,
      icon: Calendar,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950"
    },
    {
      title: "Pendentes",
      value: stats.pendentes,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50 dark:bg-yellow-950"
    },
    {
      title: "Concluídos",
      value: stats.concluidos,
      icon: CheckCircle,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-950"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {dashboardCards.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <IconComponent className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${card.color}`}>
                {card.value}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default ExamsDashboard;