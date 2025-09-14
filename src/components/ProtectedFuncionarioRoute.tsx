
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedFuncionarioRouteProps {
  children: React.ReactNode;
}

const ProtectedFuncionarioRoute = ({ children }: ProtectedFuncionarioRouteProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const funcionarioLoggedIn = localStorage.getItem('funcionario_logged');
    const funcionarioId = localStorage.getItem('funcionario_id');
    
    if (funcionarioLoggedIn === 'true' && funcionarioId) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Verificando autenticação...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/funcionario-login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedFuncionarioRoute;
