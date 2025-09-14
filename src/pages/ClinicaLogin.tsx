
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Heart, User, Lock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const ClinicaLogin = () => {
  // ... existing code ...
  // Removidos: step, accessCode, showAccessCode, codigoCorreto, showPassword
  const [loginData, setLoginData] = useState({
    email: '',
    senha: ''
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const isMobile = useIsMobile();

  // Redirecionar se já estiver logado
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Removidos: fetchCodigoClinica() e useEffect que o chamava
  // Removidos: handleAccessSubmit()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(loginData.email, loginData.senha);
      
      if (result.success) {
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast({
        title: "Erro",
        description: "Erro interno do sistema. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Removido: if (step === 'access') { ...painel de código... }

  return (
    <div className={cn(
      "min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center",
      isMobile ? "p-2" : "p-4"
    )}>
      <div className={cn("w-full space-y-4", isMobile ? "max-w-sm" : "max-w-md")}>
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-2xl w-16 h-16 flex items-center justify-center mb-4">
            <Heart className="h-8 w-8" />
          </div>
          <h1 className={cn("font-bold text-gray-900 mb-2", isMobile ? "text-xl" : "text-2xl")}>
            Portal da Clínica
          </h1>
          <p className={cn("text-gray-600", isMobile ? "text-sm" : "text-base")}>
            Acesse o dashboard administrativo
          </p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className={cn("text-center", isMobile ? "pb-2" : "pb-4")}>
            <CardTitle className={isMobile ? "text-lg" : "text-xl"}>Login da Clínica</CardTitle>
          </CardHeader>
          <CardContent className={isMobile ? "space-y-3" : "space-y-4"}>
            <form onSubmit={handleLogin} className={isMobile ? "space-y-3" : "space-y-4"}>
              <div className="space-y-2">
                <Label htmlFor="email" className={isMobile ? "text-sm" : ""}>Email</Label>
                <div className="relative">
                  <User className={cn(
                    "absolute text-gray-400 z-10",
                    isMobile ? "left-2 top-3 h-4 w-4" : "left-3 top-3 h-4 w-4"
                  )} />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Digite seu email"
                    value={loginData.email}
                    onChange={(e) => setLoginData(prev => ({ 
                      ...prev, 
                      email: e.target.value
                    }))}
                    className={cn(
                      isMobile ? "pl-8 h-12" : "pl-10"
                    )}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="senha" className={isMobile ? "text-sm" : ""}>Senha</Label>
                <div className="relative">
                  <Lock className={cn(
                    "absolute text-gray-400 z-10",
                    isMobile ? "left-2 top-3 h-4 w-4" : "left-3 top-3 h-4 w-4"
                  )} />
                  <Input
                    id="senha"
                    type="password"
                    placeholder="Sua senha"
                    value={loginData.senha}
                    onChange={(e) => setLoginData(prev => ({ 
                      ...prev, 
                      senha: e.target.value
                    }))}
                    className={cn(
                      isMobile ? "pl-8 h-12" : "pl-10"
                    )}
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className={cn(
                  "w-full bg-blue-600 hover:bg-blue-700",
                  isMobile ? "h-12 text-base" : ""
                )}
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </Button>
            </form>

            <div className="text-center">
              <Button variant="outline" onClick={() => navigate('/')} className={isMobile ? "h-10" : ""}>
                Voltar ao início
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ClinicaLogin;
