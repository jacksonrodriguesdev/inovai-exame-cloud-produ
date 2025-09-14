import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Camera, Save, User } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import LoadingSpinner from './LoadingSpinner';
import { compressFile } from '@/utils/fileCompression';
import FileCompressionInfo from './FileCompressionInfo';

interface PatientProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  paciente: any;
  onUpdate: () => void;
}

const PatientProfileModal = ({ isOpen, onClose, paciente, onUpdate }: PatientProfileModalProps) => {
  const [formData, setFormData] = useState({
    telefone: '',
    telefone_urgencia: '',
    endereco_completo: '',
    numero: '',
    bairro: '',
    cidade: '',
    cep: '',
    peso: '',
    altura: ''
  });
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Novos estados para compactação
  const [compressionInfo, setCompressionInfo] = useState<{
    originalSize: number;
    compressedSize: number;
    compressionRatio: number;
    fileName: string;
  } | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    if (paciente && isOpen) {
      setFormData({
        telefone: paciente.telefone || '',
        telefone_urgencia: paciente.telefone_urgencia || '',
        endereco_completo: paciente.endereco_completo || '',
        numero: paciente.numero || '',
        bairro: paciente.bairro || '',
        cidade: paciente.cidade || '',
        cep: paciente.cep || '',
        peso: paciente.peso || '',
        altura: paciente.altura || ''
      });
      
      if (paciente.foto_perfil_url) {
        setPreviewUrl(paciente.foto_perfil_url);
      }
    }
  }, [paciente, isOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo do arquivo
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erro",
          description: "Por favor, selecione apenas arquivos de imagem",
          variant: "destructive"
        });
        return;
      }

      // Validar tamanho (máximo 5MB antes da compactação)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB",
          variant: "destructive"
        });
        return;
      }

      setIsCompressing(true);
      setCompressionInfo(null);
      
      try {
        // Compactar imagem para perfil (400x400px, qualidade 90%)
        const { originalFile, compressedFile, compressionRatio } = await compressFile(file, {
          type: 'profile',
          maxWidth: 400,
          maxHeight: 400,
          quality: 0.9
        });

        setFotoFile(compressedFile);
        
        // Mostrar informações de compactação se houve redução significativa
        if (compressionRatio > 10) {
          setCompressionInfo({
            originalSize: originalFile.size,
            compressedSize: compressedFile.size,
            compressionRatio,
            fileName: originalFile.name
          });
        }
        
        // Criar preview
        const url = URL.createObjectURL(compressedFile);
        setPreviewUrl(url);
        
        console.log('Foto de perfil compactada:', {
          original: originalFile.size,
          compressed: compressedFile.size,
          ratio: compressionRatio
        });
        
      } catch (error) {
        console.error('Erro ao compactar foto:', error);
        setFotoFile(file);
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
      } finally {
        setIsCompressing(false);
      }
    }
  };

  const uploadFoto = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${paciente.id}-${Date.now()}.${fileExt}`;
      const filePath = `profile-pictures/${fileName}`;

      // Deletar foto anterior se existir
      if (paciente.foto_perfil_url) {
        const oldPath = paciente.foto_perfil_url.split('/').pop();
        if (oldPath) {
          await supabase.storage.from('pacientes').remove([`profile-pictures/${oldPath}`]);
        }
      }

      const { error: uploadError } = await supabase.storage
        .from('pacientes')
        .upload(filePath, file, { 
          cacheControl: '3600',
          upsert: false 
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('pacientes')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Erro no upload:', error);
      toast({
        title: "Erro no upload",
        description: "Erro ao fazer upload da foto",
        variant: "destructive"
      });
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let fotoUrl = paciente.foto_perfil_url || null;

      if (fotoFile) {
        fotoUrl = await uploadFoto(fotoFile);
        if (!fotoUrl && fotoFile) {
          setIsLoading(false);
          return;
        }
      }

      const dadosAtualizados = {
        ...formData,
        foto_perfil_url: fotoUrl,
        peso: formData.peso ? parseFloat(formData.peso) : null,
        altura: formData.altura ? parseFloat(formData.altura) : null
      };

      // Only update fields that exist in the database
      const validFields = {
        email: paciente.email, // keep current email
        ...(dadosAtualizados.foto_perfil_url && { foto_perfil_url: dadosAtualizados.foto_perfil_url })
      };

      const { error } = await supabase
        .from('pacientes')
        .update(validFields)
        .eq('id', paciente.id);

      if (error) throw error;

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      });

      setFotoFile(null);
      setCompressionInfo(null);
      onUpdate();
      onClose();

      // Forçar reload da página para atualizar o avatar no dashboard
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: "Erro ao atualizar perfil",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Meu Perfil</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Foto de Perfil */}
          <div className="text-center space-y-4">
            <Avatar className="h-24 w-24 mx-auto border-4 border-gradient-to-r from-blue-500 to-purple-500">
              <AvatarImage src={previewUrl || ''} alt="Foto do paciente" />
              <AvatarFallback className="text-2xl bg-gradient-to-r from-blue-100 to-purple-100">
                <User className="h-12 w-12" />
              </AvatarFallback>
            </Avatar>
            
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="foto-upload"
                disabled={isCompressing}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('foto-upload')?.click()}
                className="border-blue-200 hover:bg-blue-50"
                disabled={isCompressing}
              >
                <Camera className="h-4 w-4 mr-2" />
                {isCompressing ? 'Compactando...' : 
                 previewUrl ? 'Alterar Foto' : 'Adicionar Foto'}
              </Button>
            </div>
            
            {/* Informações de compactação */}
            {compressionInfo && (
              <FileCompressionInfo
                originalSize={compressionInfo.originalSize}
                compressedSize={compressionInfo.compressedSize}
                compressionRatio={compressionInfo.compressionRatio}
                fileName={compressionInfo.fileName}
                show={true}
              />
            )}
          </div>

          {/* Informações pessoais não editáveis */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 p-3 rounded-lg">
            <h4 className="font-medium text-sm text-blue-700 dark:text-blue-300 mb-2">Informações Fixas</h4>
            <div className="grid grid-cols-1 gap-2 text-sm">
              <div><strong>Nome:</strong> {paciente?.nome}</div>
              <div><strong>CPF:</strong> {paciente?.cpf}</div>
              <div><strong>RG:</strong> {paciente?.rg || 'Não informado'}</div>
            </div>
          </div>

          {/* Campos editáveis */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                placeholder="(11) 99999-9999"
              />
            </div>

            <div>
              <Label htmlFor="telefone_urgencia">Telefone de Emergência</Label>
              <Input
                id="telefone_urgencia"
                value={formData.telefone_urgencia}
                onChange={(e) => setFormData({ ...formData, telefone_urgencia: e.target.value })}
                placeholder="(11) 99999-9999"
              />
            </div>

            <div>
              <Label htmlFor="endereco_completo">Endereço Completo</Label>
              <Textarea
                id="endereco_completo"
                value={formData.endereco_completo}
                onChange={(e) => setFormData({ ...formData, endereco_completo: e.target.value })}
                placeholder="Rua, número, complemento"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="numero">Número</Label>
                <Input
                  id="numero"
                  value={formData.numero}
                  onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                  placeholder="123"
                />
              </div>
              <div>
                <Label htmlFor="bairro">Bairro</Label>
                <Input
                  id="bairro"
                  value={formData.bairro}
                  onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                  placeholder="Centro"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="cidade">Cidade</Label>
                <Input
                  id="cidade"
                  value={formData.cidade}
                  onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                  placeholder="São Paulo"
                />
              </div>
              <div>
                <Label htmlFor="cep">CEP</Label>
                <Input
                  id="cep"
                  value={formData.cep}
                  onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                  placeholder="00000-000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="peso">Peso (kg)</Label>
                <Input
                  id="peso"
                  type="number"
                  step="0.1"
                  value={formData.peso}
                  onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                  placeholder="70.5"
                />
              </div>
              <div>
                <Label htmlFor="altura">Altura (m)</Label>
                <Input
                  id="altura"
                  type="number"
                  step="0.01"
                  value={formData.altura}
                  onChange={(e) => setFormData({ ...formData, altura: e.target.value })}
                  placeholder="1.75"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading || isCompressing}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || isCompressing} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              {isLoading ? (
                <LoadingSpinner size="sm" className="mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isLoading ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PatientProfileModal;
