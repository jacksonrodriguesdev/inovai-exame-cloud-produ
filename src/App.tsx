import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ui/theme-provider";
import Index from "./pages/Index";
import ExamModuleDashboard from "./pages/ExamModuleDashboard";
import Pacientes from "./pages/Pacientes";
import CentralExames from "./pages/CentralExames";
import FuncionarioLogin from "./pages/FuncionarioLogin";
import PacienteLogin from "./pages/PacienteLogin";
import PortalPaciente from "./pages/PortalPaciente";
import FuncionarioPerfil from "./pages/FuncionarioPerfil";
import FuncionarioPacientes from "./pages/FuncionarioPacientes";
import FuncionarioExames from "./pages/FuncionarioExames";
import ClinicaLogin from "./pages/ClinicaLogin";
import AdminAccess from "./pages/AdminAccess";
import NotFound from "./pages/NotFound";
import SimplifiedPortalPaciente from "./pages/SimplifiedPortalPaciente";
import ExamModuleLayout from "./components/ExamModuleLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import ProtectedFuncionarioRoute from "./components/ProtectedFuncionarioRoute";
import { FuncionarioAuthProvider } from './hooks/useFuncionarioAuth';
import { PacienteAuthProvider } from './hooks/usePacienteAuth';
import Funcionarios from "./pages/funcionarios";
import FuncionarioDashboard from "./pages/FuncionarioDashboard";   // (novo import)
import ConfiguracoesClinica from "./pages/ConfiguracoesClinica";
import Pagamentos from "./pages/Pagamentos";

const queryClient = new QueryClient();

// Dentro do componente: function App() { ... }
import React from "react";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <FuncionarioAuthProvider>
            <PacienteAuthProvider>
              <Router>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<Index />} />
                  <Route path="/funcionario-login" element={<FuncionarioLogin />} />
                  <Route path="/paciente-login" element={<PacienteLogin />} />
                  <Route path="/portal-paciente" element={<PortalPaciente />} />
                  <Route path="/clinica-login" element={<ClinicaLogin />} />
                  <Route path="/admin-access" element={<AdminAccess />} />

                  {/* Protected clinic routes */}
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <ExamModuleLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<ExamModuleDashboard />} />
                    <Route path="pacientes" element={<Pacientes />} />
                    <Route path="central-exames" element={<CentralExames />} />
                    <Route path="configuracoes-clinica" element={<ConfiguracoesClinica />} />
                    <Route path="funcionarios" element={<Funcionarios />} />
                  </Route>

                  {/* Direct access routes */}
                  <Route path="/pacientes" element={
                    <ProtectedRoute>
                      <ExamModuleLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<Pacientes />} />
                  </Route>
                  
                  <Route path="/central-exames" element={
                    <ProtectedRoute>
                      <ExamModuleLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<CentralExames />} />
                  </Route>

                  <Route path="/configuracoes-clinica" element={
                    <ProtectedRoute>
                      <ExamModuleLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<ConfiguracoesClinica />} />
                  </Route>

                  <Route path="/funcionarios" element={
                    <ProtectedRoute>
                      <ExamModuleLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<Funcionarios />} />
                  </Route>

                  {/* NOVA: rota Pagamentos protegida da clínica */}
                  <Route path="/pagamentos" element={
                    <ProtectedRoute>
                      <ExamModuleLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<Pagamentos />} />
                  </Route>

                  {/* Protected funcionario routes */}
                  <Route path="/funcionario" element={
                    <ProtectedFuncionarioRoute>
                      <ExamModuleLayout />
                    </ProtectedFuncionarioRoute>
                  }>
                    {/* Dashboard do funcionário usa o mesmo dashboard da clínica */}
                    <Route index element={<ExamModuleDashboard />} />
                    {/* Pacientes do funcionário usa a mesma página de pacientes da clínica */}
                    <Route path="pacientes" element={<Pacientes />} />
                    {/* Central de Exames do funcionário usa a mesma página da clínica */}
                    <Route path="central-exames" element={<CentralExames />} />
                    {/* REMOVIDO: rota de pagamentos daqui */}
                  </Route>

                  {/* Simplified portal */}
                  <Route path="/simplified-portal" element={<SimplifiedPortalPaciente />} />

                  {/* Catch all route */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Router>
            </PacienteAuthProvider>
          </FuncionarioAuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;