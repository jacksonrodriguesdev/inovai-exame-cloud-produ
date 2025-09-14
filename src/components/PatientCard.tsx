import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Eye, Edit, Trash2, Calendar, Phone, Mail } from "lucide-react";
import { getPatientAvatar } from "@/utils/getPatientAvatar";

interface Patient {
  id: string;
  nome: string;
  cpf: string;
  data_nascimento?: string;
  telefone?: string;
  email?: string;
  sexo?: string;
}

interface PatientCardProps {
  patient: Patient;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const PatientCard = ({ patient, onView, onEdit, onDelete }: PatientCardProps) => {
  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return 'N/A';
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <img src={getPatientAvatar({ nome: patient.nome })} alt={patient.nome} className="w-12 h-12 rounded-full" />
          <div>
            <h3 className="text-lg font-semibold">{patient.nome}</h3>
            <p className="text-sm">CPF: {patient.cpf}</p>
            {patient.data_nascimento && <p className="text-sm">Idade: {calculateAge(patient.data_nascimento)}</p>}
          </div>
        </div>

        <div className="flex space-x-2">
          <Button onClick={onView} size="sm" variant="outline"><Eye className="h-4 w-4 mr-1" />Detalhes</Button>
          <Button onClick={onEdit} size="sm" variant="outline"><Edit className="h-4 w-4 mr-1" />Editar</Button>
          <Button onClick={onDelete} size="sm" variant="outline"><Trash2 className="h-4 w-4 mr-1" />Excluir</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientCard;