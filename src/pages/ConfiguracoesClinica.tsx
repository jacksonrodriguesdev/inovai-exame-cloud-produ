import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from '@/integrations/supabase/client';
import { Save, Settings, Shield, Link } from "lucide-react"; // <- Ícone 'Link' importado aqui
import { CLINICA_ID } from '@/hooks/useClinica';
import bcrypt from 'bcryptjs';

interface ConfiguracaoClinica {
  id: string;
  clinica_id: string;
  email_login_clinica: string;
  senha_acesso_clinica: string;
  codigo_acesso_admin: string;
  codigo_acesso_clinica: string;
  codigo_acesso_funcionario: string;
  created_at: string;
  updated_at: string;
}

interface ClinicaInfo {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  cnpj: string;
  plano_atual: string;
}

const ConfiguracoesClinica = () => {
  const [config, setConfig] = useState<Partial<ConfiguracaoClinica>>({
    clinica_id: '',
    email_login_clinica: '',
    senha_acesso_clinica: '',
    codigo_acesso_admin: '',
    codigo_acesso_clinica: '',
    codigo_acesso_funcionario: ''
  });
  const [clinicaInfo, setClinicaInfo] = useState<Partial<ClinicaInfo>>({
    nome: '',
    email: '',
    telefone: '',
    endereco: '',
    cidade: '',
    estado: '',
    cep: '',
    cnpj: '',
    plano_atual: 'Trial 30 dias'
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const clinicaId = CLINICA_ID;

  interface ClinicaCentral {
    clinica_id: string;
    nome: string;
    email: string;
    telefone?: string;
    senha_hash?: string;
    created_at?: string;
    updated_at?: string;
  }

  const [central, setCentral] = useState<Partial<ClinicaCentral>>({
    clinica_id: '',
    nome: '',
    email: '',
    telefone: ''
  });
  const [novaSenha, setNovaSenha] = useState('');

  useEffect(() => {
    fetchConfiguracoes();
    fetchClinicaInfo();
    fetchClinicaCentral();
  }, []);

  const fetchConfiguracoes = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('configuracoes_clinica')
        .select('*')
        .eq('clinica_id', clinicaId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Erro ao buscar configurações:', error);
        toast({
          title: "Erro",
          description: "Erro ao carregar configurações da clínica",
          variant: "destructive"
        });
        return;
      }

      if (data) {
        setConfig(data);
      } else {
        // Criar configuração inicial se não existir
        setConfig(prev => ({ ...prev, clinica_id: clinicaId }));
      }
    } catch (error) {
      console.error('Erro ao buscar configurações:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar configurações da clínica",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchClinicaInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('clinicas')
        .select('*')
        .eq('id', clinicaId)
        .single();

      if (error) {
        console.error('Erro ao buscar informações da clínica:', error);
        return;
      }

      if (data) {
        setClinicaInfo({
          id: data.id,
          nome: data.nome || '',
          email: data.email || '',
          telefone: data.telefone || '',
          endereco: data.endereco || '',
          cidade: 'João Pessoa', // Valor padrão
          estado: 'Paraíba', // Valor padrão
          cep: '58000-000', // Valor padrão
          cnpj: 'XX.XXX.XXX/XXXX-XX', // Valor padrão
          plano_atual: 'Trial 30 dias' // Valor padrão
        });
      }
    } catch (error) {
      console.error('Erro ao buscar informações da clínica:', error);
    }
  };

  const fetchClinicaCentral = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clinica_central')
        .select('*')
        .eq('clinica_id', clinicaId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Erro ao buscar clinica_central:', error);
        toast({
          title: "Erro",
          description: "Erro ao carregar dados da clínica",
          variant: "destructive"
        });
        return;
      }

      if (data) {
        setCentral({
          clinica_id: data.clinica_id,
          nome: data.nome,
          email: data.email,
          telefone: data.telefone
        });
      } else {
        setCentral(prev => ({ ...prev, clinica_id: clinicaId }));
      }
    } catch (err) {
      console.error('Erro ao buscar clinica_central:', err);
      toast({
        title: "Erro",
        description: "Erro ao carregar dados da clínica",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!clinicaId) {
      toast({
        title: "Erro",
        description: "Clínica não identificada",
        variant: "destructive"
      });
      return;
    }

    if (!config.email_login_clinica || !config.senha_acesso_clinica) {
      toast({
        title: "Erro",
        description: "Email e senha de acesso são obrigatórios",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);

    try {
      const configData = {
        ...config,
        clinica_id: clinicaId,
        updated_at: new Date().toISOString()
      };

      // Verificar se já existe configuração
      const { data: existingConfig } = await supabase
        .from('configuracoes_clinica')
        .select('id')
        .eq('clinica_id', clinicaId)
        .single();

      if (existingConfig) {
        // Atualizar
        const { error } = await supabase
          .from('configuracoes_clinica')
          .update(configData)
          .eq('clinica_id', clinicaId);

        if (error) throw error;
      } else {
        // Inserir
        const { error } = await supabase
          .from('configuracoes_clinica')
          .insert([configData]);

        if (error) throw error;
      }

      toast({
        title: "Sucesso!",
        description: "Configurações salvas com sucesso.",
      });

      // Recarregar configurações
      await fetchConfiguracoes();
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar configurações",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof ConfiguracaoClinica, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleClinicaInfoChange = (field: keyof ClinicaInfo, value: any) => {
    setClinicaInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveClinicaInfo = async () => {
    if (!clinicaId) {
      toast({
        title: "Erro",
        description: "Clínica não identificada",
        variant: "destructive"
      });
      return;
    }

    if (!central.nome || !central.email) {
      toast({
        title: "Erro",
        description: "Nome e email são obrigatórios",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      // Monta payload base
      const payload: any = {
        clinica_id: clinicaId,
        nome: central.nome?.trim(),
        email: central.email?.trim(),
        telefone: central.telefone?.trim() || null,
        updated_at: new Date().toISOString(),
      };
    
      // Se nova senha informada, gerar hash
      if (novaSenha && novaSenha.trim().length > 0) {
        payload.senha_hash = await bcrypt.hash(novaSenha.trim(), 10);
      }
    
      // Verifica se já existe registro
      const { data: existing } = await supabase
        .from('clinica_central')
        .select('clinica_id')
        .eq('clinica_id', clinicaId)
        .single();
    
      if (existing) {
        const { error } = await supabase
          .from('clinica_central')
          .update(payload)
          .eq('clinica_id', clinicaId);
    
        if (error) throw error;
      } else {
        // Inserção inicial: exigir definição de senha
        if (!payload.senha_hash) {
          toast({
            title: "Defina uma senha",
            description: "Informe uma nova senha para ativar o acesso da clínica.",
            variant: "destructive"
          });
          setSaving(false);
          return;
        }
        const { error } = await supabase
          .from('clinica_central')
          .insert([payload]);
    
        if (error) throw error;
      }
    
      toast({
        title: "Sucesso!",
        description: "Dados da clínica salvos com sucesso."
      });
    
      setNovaSenha(''); // limpar campo de senha
      await fetchClinicaCentral();
    } catch (err) {
      console.error('Erro ao salvar clinica_central:', err);
      toast({
        title: "Erro",
        description: "Erro ao salvar dados da clínica",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  if (!clinicaId) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-gray-500">Clínica não identificada</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Carregando configurações...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Settings className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configurações - Unovai Exame Cloud</h1>
          <p className="text-gray-600">Configure as informações e opções da sua clínica</p>
        </div>
      </div>

      {/* Informações do Módulo de Exames */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Informações do Módulo de Exames
          </CardTitle>
          <CardDescription>
            Visão geral de como utilizar o módulo e links úteis para a equipe e pacientes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
          <ul className="list-disc pl-5 space-y-2">
            <li>Gestão de exames: crie, edite e acompanhe os exames pela tela “Exames” no menu lateral.</li>
            <li>Envio de laudos: anexe PDFs e imagens diretamente no exame. O paciente acessa no Portal do Paciente com CPF e a senha do exame.</li>
            <li>Acesso do colaborador: utilize o Portal do Funcionário para operar o módulo de exames.</li>
            <li>Segurança: defina/atualize a senha do exame ao gerar o laudo e compartilhe com o paciente de forma segura.</li>
          </ul>
          <div className="rounded-md border border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-900/30 text-gray-600 dark:text-gray-300">
            Dica: os links diretos dos portais estão no card “Links de Portais da Clínica” mais abaixo.
          </div>
        </CardContent>
      </Card>


      {/* Configurações de Acesso */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Configurações de Acesso
          </CardTitle>
          <CardDescription>
            Configure as informações e credenciais da clínica
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nome_clinica">Nome da Clínica *</Label>
              <Input
                id="nome_clinica"
                type="text"
                value={central.nome || ''}
                onChange={(e) => setCentral(prev => ({ ...prev, nome: e.target.value }))}
                placeholder="Ex: Clínica Exames XYZ"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                type="text"
                value={central.telefone || ''}
                onChange={(e) => setCentral(prev => ({ ...prev, telefone: e.target.value }))}
                placeholder="(83) 99999-9999"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email_login">Email de Login *</Label>
              <Input
                id="email_login"
                type="email"
                value={central.email || ''}
                onChange={(e) => setCentral(prev => ({ ...prev, email: e.target.value }))}
                placeholder="admin@suaclinica.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nova_senha">Nova Senha (opcional)</Label>
              <Input
                id="nova_senha"
                type="password"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Deixe em branco para manter a senha atual"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* NOVO CARD ADICIONADO AQUI */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            Links de Portais da Clínica
          </CardTitle>
          <CardDescription>
            Acesse os diferentes portais disponíveis para sua clínica.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
        
          <div className="space-y-2">
            <Label>Portal do Funcionário</Label>
            <a href="http://www.inovaiexamecloud.pro/funcionario-login" target="_blank" rel="noopener noreferrer" className="block text-sm text-blue-600 hover:underline">
              http://www.inovaiexamecloud.pro/funcionario-login
            </a>
          </div>
          <div className="space-y-2">
            <Label>Portal do Paciente</Label>
            <p className="text-sm text-gray-800"> http://www.inovaiexamecloud.pro/paciente-login</p>
            <p className="text-xs text-gray-500">
              O link do portal do paciente é dinâmico e deve ser compartilhado diretamente com o paciente, incluindo seu CPF e a senha do exame.
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Botão Salvar */}
      <div className="flex justify-end">
        <Button
          onClick={handleSaveClinicaInfo}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Salvando...' : 'Salvar Dados da Clínica'}
        </Button>
      </div>
    </div>
  );
};

export default ConfiguracoesClinica;