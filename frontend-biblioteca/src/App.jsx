import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Livros from './pages/Livros';
import Leitores from './pages/Leitores';
import Usuarios from './pages/Usuario';
import Emprestimos from './pages/Emprestimos';

// 1. CRIAR O COMPONENTE DE ROTA PROTEGIDA
// Este componente recebe a página que queremos abrir (children)
const RotaProtegida = ({ children }) => {
  // Verificamos se existe um token guardado
  const token = localStorage.getItem('token');
  
  // Se não houver token, redireciona imediatamente para o login
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  // Se houver token, deixa passar e renderiza a página
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Rotas Públicas */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        {/* Rotas Protegidas - Envolvemos as páginas com a <RotaProtegida> */}
        <Route 
          path="/dashboard" 
          element={
            <RotaProtegida>
              <Dashboard />
            </RotaProtegida>
          } 
        />
        <Route 
          path="/livros" 
          element={
            <RotaProtegida>
              <Livros />
            </RotaProtegida>
          } 
        />
        <Route 
          path="/leitores" 
          element={
            <RotaProtegida>
              <Leitores />
            </RotaProtegida>
          } 
        />
        <Route 
          path="/usuarios" 
          element={
            <RotaProtegida>
              <Usuarios />
            </RotaProtegida>
          } 
        />
        <Route 
          path="/emprestimos" 
          element={
            <RotaProtegida>
              <Emprestimos />
            </RotaProtegida>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;