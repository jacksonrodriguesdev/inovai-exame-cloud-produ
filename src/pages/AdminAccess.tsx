// imports do componente AdminAccess
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, User, UserCheck, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from '@/integrations/supabase/client';

const AdminAccess = () => {
  const [accessCode, setAccessCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [codigoCorreto, setCodigoCorreto] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchCodigoAdmin = useCallback(async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('configuracoes_clinica')
        .select('codigo_acesso_admin')
        .eq('clinica_id', '00000000-0000-0000-0000-000000000001')
        .single();

      if (error) {
        console.error('Erro ao buscar código admin:', error);
        setCodigoCorreto('admin2024');
      } else {
        setCodigoCorreto(data.codigo_acesso_admin);
      }
    } catch (error) {
      console.error('Erro ao buscar código admin:', error);
      setCodigoCorreto('admin2024');
    }
  }, []);

  useEffect(() => {
    fetchCodigoAdmin();
  }, [fetchCodigoAdmin]);

  const handleAccessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (accessCode === codigoCorreto) {
      setIsAuthenticated(true);
      toast({
        title: "Acesso liberado",
        description: "Bem-vindo ao painel administrativo",
      });
    } else {
      toast({
        title: "Código inválido",
        description: "Verifique o código de acesso e tente novamente",
        variant: "destructive"
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-red-200 shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="bg-red-600 text-white p-3 rounded-full">
                <Shield className="h-8 w-8" />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-red-600">Área Restrita</CardTitle>
              <CardDescription>
                Acesso apenas para administradores autorizados
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAccessSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="access-code">Código de Acesso</Label>
                <div className="relative">
                  <Input
                    id="access-code"
                    type={showCode ? "text" : "password"}
                    placeholder="Digite o código de acesso"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCode(!showCode)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">
                Verificar Acesso
              </Button>
            </form>

            <div className="mt-4 text-center">
              <Button variant="outline" onClick={() => navigate('/')}>
                Voltar ao início
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Painel Administrativo</h1>
          <p className="text-gray-300">Acesso aos sistemas de gestão</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Login da Clínica */}
          <Card className="bg-blue-50 border-blue-200 hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-600 text-white p-3 rounded-full">
                  <User className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-blue-600">Sistema da Clínica</CardTitle>
              <CardDescription>
                Acesso completo ao dashboard administrativo da clínica
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button 
                onClick={() => navigate('/clinica-login')}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                Acessar Sistema da Clínica
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                Gestão completa de pacientes, exames e relatórios
              </p>
            </CardContent>
          </Card>

          {/* Login do Funcionário */}
          <Card className="bg-green-50 border-green-200 hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-green-600 text-white p-3 rounded-full">
                  <UserCheck className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-green-600">Sistema do Funcionário</CardTitle>
              <CardDescription>
                Acesso limitado para funcionários da clínica
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button 
                onClick={() => navigate('/funcionario-login')}
                className="w-full bg-green-600 hover:bg-green-700"
                size="lg"
              >
                Acessar Sistema do Funcionário
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                Agenda, pacientes e perfil do funcionário
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center">
          <Button 
            variant="outline" 
            onClick={() => navigate('/')}
            className="text-white border-white hover:bg-white hover:text-gray-900"
          >
            Voltar ao Site Principal
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminAccess;
