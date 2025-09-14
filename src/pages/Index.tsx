import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { 
  Heart,
  ArrowRight,
  FileText,
  UserCheck,
  Stethoscope,
  Settings
} from "lucide-react";
import FuturisticHero from "@/components/FuturisticHero";
import SystemFeatures from "@/components/SystemFeatures";
import SystemStats from "@/components/SystemStats";
import PricingSection from "@/components/PricingSection";
import WhatsAppFloat from "@/components/WhatsAppFloat";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      {/* Navbar */}
      <nav className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 rounded-lg">
                <Heart className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                Módulo de Exames
              </span>
            </div>

            {/* Admin Access Button */}
            <Button 
              onClick={() => navigate('/clinica-login')}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              <Settings className="h-4 w-4 mr-2" />
              Acesso Admin
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Sistema de Gestão de 
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {" "}Exames Médicos
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            Plataforma completa para gestão de exames, com upload de arquivos, 
            portal do paciente e sistema de autenticação seguro.
          </p>

          {/* Access Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/clinica-login')}>
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Sistema Principal</h3>
                <p className="text-gray-600 mb-4">Acesso completo ao sistema de exames</p>
                <Button className="w-full">
                  Acessar Sistema
                </Button>
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/paciente-login')}>
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <UserCheck className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Portal do Paciente</h3>
                <p className="text-gray-600 mb-4">Acesse seus exames e resultados</p>
                <Button className="w-full">
                  Acessar Portal
                </Button>
              </div>
            </Card>
            
            <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/funcionario-login')}>
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Stethoscope className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Portal do Funcionário</h3>
                <p className="text-gray-600 mb-4">Acesso para funcionários da clínica</p>
                <Button className="w-full">
                  Acessar Portal
                </Button>
              </div>
            </Card>
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">
              Sistema completo de gestão de exames médicos
            </p>
            <div className="text-sm text-gray-500 space-y-1">
              <p>✓ Upload e download de arquivos (PDF, imagens)</p>
              <p>✓ Gestão de médicos responsáveis</p>
              <p>✓ Portal exclusivo para pacientes</p>
              <p>✓ Sistema de autenticação seguro</p>
              <p>✓ Suporte a múltiplos formatos de arquivo</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <SystemFeatures />

      {/* Stats Section */}
      <SystemStats />

      {/* WhatsApp Float */}
      <WhatsAppFloat />
    </div>
  );
};

export default Index;