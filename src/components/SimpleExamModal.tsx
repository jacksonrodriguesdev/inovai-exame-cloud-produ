import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Calendar, User, FileText, Stethoscope, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from '@/integrations/supabase/client';
import { useClinica } from '@/hooks/useClinica';

interface SimpleExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam?: any;
  onSuccess: () => void;
}

const SimpleExamModal = ({ isOpen, onClose, exam, onSuccess }: SimpleExamModalProps) => {
  const [formData, setFormData] = useState({
    tipo: '',
    data_exame: '',
    paciente_id: '',
    status: 'pendente',
    comentarios: '',
    medico_responsavel: ''
  });
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [laudo, setLaudo] = useState<File | null>(null);
  const { toast } = useToast();
  const { clinica } = useClinica();

  useEffect(() => {
    if (isOpen) {
      fetchPacientes();
      if (exam) {
        setFormData({
          tipo: exam.tipo || '',
          data_exame: exam.data_exame?.split('T')[0] || '',
          paciente_id: exam.paciente_id || '',
          status: exam.status || 'pendente',
          comentarios: exam.comentarios || '',
          medico_responsavel: exam.medico_responsavel || ''
        });
      } else {
        setFormData({
          tipo: '',
          data_exame: '',
          paciente_id: '',
          status: 'pendente',
          comentarios: '',
          medico_responsavel: ''
        });
        setArquivos([]);
        setLaudo(null);
      }
    }
  }, [isOpen, exam]);

  const fetchPacientes = async () => {
    if (!clinica?.id) return;

    try {
      const { data, error } = await supabase
        .from('pacientes')
        .select('id, nome')
        .eq('clinica_id', clinica.id);

      if (error) throw error;
      setPacientes(data || []);
    } catch (error) {
      console.error('Erro ao buscar pacientes:', error);
    }
  };

  const uploadToStorage = async (folder: string, file: File) => {
    // cast supabase como any para ignorar erro de TS
    return await (supabase as any).storage.from(folder).upload(`${Date.now()}_${file.name}`, file);
  };

  function getErrorMessage(err: any) {
    if (err?.message) return err.message;
    if (typeof err === 'string') return err;
    return 'Erro desconhecido';
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clinica?.id) {
      toast({
        title: 'Erro',
        description: 'ID da clínica não encontrado. Faça login novamente.',
        variant: 'destructive',
      });
      return;
    }
    if (!formData.paciente_id) {
      toast({
        title: 'Erro',
        description: 'Selecione um paciente antes de salvar.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);

      /* 1. Upload de imagens */
      const arquivos_urls: string[] = [];
      const arquivos_nomes: string[] = [];

      for (const file of arquivos) {
        const { data, error } = await uploadToStorage('exames-arquivos', file);
        if (error) throw error;
        arquivos_urls.push(data.path);
        arquivos_nomes.push(file.name);
      }

      /* 2. Upload do laudo (opcional) */
      let laudo_url: string | null = null;
      let laudo_nome: string | null = null;

      if (laudo) {
        const { data, error } = await uploadToStorage('exames-arquivos', laudo);
        if (error) throw error;
        laudo_url = data.path;
        laudo_nome = laudo.name;
      }

      /* 3. Monta objeto */
      const examData = {
        ...formData,
        clinica_id: clinica.id,
        data_exame: new Date(formData.data_exame + 'T12:00:00').toISOString(),
        arquivos_urls,
        arquivos_nomes,
        laudo_url,
        laudo_nome,
      };

      const { error } = exam
        ? await supabase.from('exames').update(examData).eq('id', exam.id)
        : await supabase.from('exames').insert(examData);

      if (error) throw error;

      toast({ title: 'Exame salvo com sucesso!' });
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Erro ao salvar exame:', error);
      toast({
        title: 'Erro',
        description: `Erro ao salvar exame: ${getErrorMessage(error)}`,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    tipo: 'arquivos' | 'laudo' = 'arquivos'
  ) => {
    if (e.target.files) {
      if (tipo === 'arquivos') {
        setArquivos((prev) => [...prev, ...Array.from(e.target.files)]);
      } else {
        setLaudo(e.target.files[0]);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {exam ? 'Editar Exame' : 'Novo Exame'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tipo e Data */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tipo" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Tipo do Exame
              </Label>
              <Input
                id="tipo"
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                placeholder="Ex: Hemograma, Raio-X, Ultrassom..."
                required
              />
            </div>

            <div>
              <Label htmlFor="data_exame" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Data do Exame
              </Label>
              <Input
                id="data_exame"
                type="date"
                value={formData.data_exame}
                onChange={(e) => setFormData({ ...formData, data_exame: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Paciente e Médico */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="paciente_id" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Paciente
              </Label>
              {exam?.paciente_nome && (
                <div className="text-xs text-muted-foreground mb-2">
                  Paciente selecionado: {exam.paciente_nome}
                </div>
              )}
              <Select
                value={formData.paciente_id}
                onValueChange={(value) => setFormData({ ...formData, paciente_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um paciente" />
                </SelectTrigger>
                <SelectContent>
                  {pacientes.map((paciente) => (
                    <SelectItem key={paciente.id} value={paciente.id}>
                      {paciente.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="medico_responsavel" className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                Médico Responsável
              </Label>
              <Input
                id="medico_responsavel"
                value={formData.medico_responsavel}
                onChange={(e) => setFormData({ ...formData, medico_responsavel: e.target.value })}
                placeholder="Digite o nome do médico responsável"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <Label htmlFor="status">Status do Exame</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="em_andamento">Em Andamento</SelectItem>
                <SelectItem value="concluido">Concluído</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Arquivos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Fotos */}
            <div>
              <Label htmlFor="arquivos" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Fotos do Exame
              </Label>
              <Input
                id="arquivos"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="cursor-pointer"
              />
              {arquivos.length > 0 && (
                <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                  {arquivos.map((file, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="w-full h-32 object-cover rounded-lg border shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setArquivos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Laudo */}
            <div>
              <Label htmlFor="laudo" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Laudo Médico
              </Label>
              <Input
                id="laudo"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleFileChange(e, 'laudo')}
                className="cursor-pointer"
              />
              {laudo && (
                <div className="mt-2 p-2 border rounded-md bg-gray-50 text-sm flex items-center justify-between">
                  <span>{laudo.name}</span>
                  <button
                    type="button"
                    onClick={() => setLaudo(null)}
                    className="text-red-500 hover:underline"
                  >
                    Remover
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Comentários */}
          <div>
            <Label htmlFor="comentarios">Observações</Label>
            <Textarea
              id="comentarios"
              value={formData.comentarios}
              onChange={(e) => setFormData({ ...formData, comentarios: e.target.value })}
              placeholder="Observações sobre o exame, instruções especiais..."
              rows={3}
            />
          </div>

          {/* Ações */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : exam ? 'Atualizar Exame' : 'Criar Exame'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SimpleExamModal;