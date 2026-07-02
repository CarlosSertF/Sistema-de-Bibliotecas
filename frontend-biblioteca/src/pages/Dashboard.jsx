import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  
  // Recupera os dados do usuário que salvamos no login
  const usuarioString = localStorage.getItem('usuario');
  const usuario = usuarioString ? JSON.parse(usuarioString) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login');
  };

  // Se por acaso alguém tentar acessar /dashboard sem estar logado
  if (!usuario) {
    return (
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <h2>Acesso Negado</h2>
        <button onClick={() => navigate('/login')}>Voltar para o Login</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <h1>Painel da Biblioteca</h1>
        <div>
          <span style={{ marginRight: '15px' }}>
            Olá, <strong>{usuario.nome}</strong> ({usuario.papel})
          </span>
          <button 
            onClick={handleLogout}
            style={{ padding: '5px 15px', background: '#dc3545', color: 'white', border: 'none', cursor: 'pointer' }}
          >
            Sair
          </button>
        </div>
      </header>

      <main style={{ marginTop: '20px' }}>
        <h2>Menu Rápido</h2>
        <p>Aqui colocaremos os botões de navegação dependendo do seu perfil de {usuario.papel}.</p>
        
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          {/* Estes botões ainda não funcionam, são apenas para visualização inicial */}
          <button onClick={() => navigate('/livros')} style={{ padding: '10px', cursor: 'pointer' }}> Gerenciar Livros </button>
          
          {(usuario.papel === 'ADMIN' || usuario.papel === 'BIBLIOTECARIO') && (
            <>
              <button onClick={() => navigate('/leitores')} style={{ padding: '10px', cursor: 'pointer' }}> Gerenciar Leitores </button>
              <button onClick={() => navigate('/emprestimos')} style={{ padding: '10px', cursor: 'pointer' }}> Empréstimos e Devoluções </button>
            </>
          )}

          {/* NOVO BOTÃO: Aparece EXCLUSIVAMENTE para o Administrador */}
          {usuario.papel === 'ADMIN' && (
            <button onClick={() => navigate('/usuarios')} style={{ padding: '10px', cursor: 'pointer', background: '#343a40', color: 'white' }}> 
              Gerenciar Usuários (Staff) 
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;