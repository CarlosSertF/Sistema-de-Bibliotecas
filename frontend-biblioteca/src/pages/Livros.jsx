import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Livros() {
  const [livros, setLivros] = useState([]);
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  const usuarioString = localStorage.getItem('usuario');
  const usuario = usuarioString ? JSON.parse(usuarioString) : null;

  // Estados para o formulário de novo livro
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [editora, setEditora] = useState('');
  const [anoPublicacao, setAnoPublicacao] = useState('');
  const [categoria, setCategoria] = useState('');
  const [isbn, setIsbn] = useState('');
  const [qtdTotal, setQtdTotal] = useState('');

  // 1. NOVOS ESTADOS PARA A BUSCA
  const [termoBusca, setTermoBusca] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('titulo'); // O padrão inicial é buscar por título

  // Busca os livros assim que a página carrega
  useEffect(() => {
    carregarLivros();
  }, []);

  const carregarLivros = async (filtroManual = termoBusca, tipoManual = tipoFiltro) => {
    try {
      let url = '/livros';
      
      // Se houver algo digitado na busca, montamos a URL com os filtros
      if (filtroManual) {
        url += `?${tipoManual}=${filtroManual}`;
      }
      
      const response = await api.get(url);
      setLivros(response.data);
    } catch (err) {
      setErro('Erro ao carregar a lista de livros.');
    }
  };

  const handleBuscar = (e) => {
    e.preventDefault(); // Evita que a tela pisque/recarregue
    carregarLivros(); // Chama a API usando os estados termoBusca e tipoFiltro
  };

  const handleCadastrar = async (e) => {
    e.preventDefault();
    try {
      await api.post('/livros', {
        titulo,
        autor,
        editora,
        ano_publicacao: parseInt(anoPublicacao),
        categoria,
        isbn,
        qtd_total: parseInt(qtdTotal)
      });
      
      // Limpa o formulário e recarrega a lista
      setTitulo(''); setAutor(''); setEditora(''); 
      setAnoPublicacao(''); setCategoria(''); setIsbn(''); setQtdTotal('');
      carregarLivros();
    } catch (err) {
      alert(err.response?.data?.erro || 'Erro ao cadastrar livro.');
    }
  };

  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este livro?')) {
      try {
        await api.delete(`/livros/${id}`);
        carregarLivros();
      } catch (err) {
        alert(err.response?.data?.erro || 'Erro ao excluir livro.');
      }
    }
  };

  return (

    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: '20px' }}>
        ⬅ Voltar ao Dashboard
      </button>
      
      <h2>Gerenciamento de Livros</h2>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}


      {/* Formulário de Cadastro - Visível apenas para ADMIN e BIBLIOTECARIO */}
      {usuario?.papel !== 'LEITOR' && (
        <div style={{ background: '#f4f4f4', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <h3>Cadastrar Novo Livro</h3>
          <form onSubmit={handleCadastrar} style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <input type="text" placeholder="Título" value={titulo} onChange={e => setTitulo(e.target.value)} required />
            <input type="text" placeholder="Autor" value={autor} onChange={e => setAutor(e.target.value)} required />
            <input type="text" placeholder="Editora" value={editora} onChange={e => setEditora(e.target.value)} required />
            <input type="number" placeholder="Ano" value={anoPublicacao} onChange={e => setAnoPublicacao(e.target.value)} required />
            <input type="text" placeholder="Categoria" value={categoria} onChange={e => setCategoria(e.target.value)} required />
            <input type="text" placeholder="ISBN" value={isbn} onChange={e => setIsbn(e.target.value)} required />
            <input type="number" placeholder="Quantidade" value={qtdTotal} onChange={e => setQtdTotal(e.target.value)} required />
            <button type="submit" style={{ background: '#28a745', color: 'white', border: 'none', padding: '5px 15px', cursor: 'pointer' }}>Salvar</button>
          </form>
        </div>
      )}

      <div style={{ background: '#e9ecef', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Buscar Livros</h3>
        <form onSubmit={handleBuscar} style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          
          {/* Dropdown para escolher o tipo de filtro */}
          <select value={tipoFiltro} onChange={e => setTipoFiltro(e.target.value)} style={{ padding: '7px', borderRadius: '4px' }}>
            <option value="titulo">Título</option>
            <option value="autor">Autor</option>
            <option value="categoria">Categoria</option>
            <option value="isbn">ISBN</option>
            <option value="disponivel">Apenas Disponíveis (digite 'true')</option>
          </select>
          
          {/* Campo de texto onde o usuário digita */}
          <input 
            type="text" 
            placeholder="Digite sua busca..." 
            value={termoBusca} 
            onChange={e => setTermoBusca(e.target.value)} 
            style={{ padding: '7px', flex: 1, borderRadius: '4px', border: '1px solid #ccc' }}
          />
          
          <button type="submit" style={{ background: '#17a2b8', color: 'white', border: 'none', padding: '7px 15px', cursor: 'pointer', borderRadius: '4px' }}>
            Pesquisar
          </button>
          
          {/* Botão para limpar tudo e voltar ao normal */}
          <button 
            type="button" 
            onClick={() => { 
              setTermoBusca(''); // Limpa o estado visual
              carregarLivros('', tipoFiltro); // Força a busca vazia na API
            }} 
            style={{ background: '#6c757d', color: 'white', border: 'none', padding: '7px 15px', cursor: 'pointer', borderRadius: '4px' }}
          >
            Limpar Filtros
          </button>
        </form>
      </div>

      {/* Lista de Livros */}
      <h3>Acervo Atual</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ background: '#ddd' }}>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Título</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Autor</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Disponível / Total</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Status</th>
            
            {/* Esconde o cabeçalho de Ações para o Leitor */}
            {usuario?.papel !== 'LEITOR' && (
              <th style={{ padding: '10px', border: '1px solid #ccc' }}>Ações</th>
            )}
          </tr>
        </thead>
        <tbody>
          {livros.map(livro => (
            <tr key={livro.id}>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{livro.titulo}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{livro.autor}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{livro.qtd_disponivel} / {livro.qtd_total}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{livro.status}</td>
              
              {/* Esconde o botão de Excluir para o Leitor */}
              {usuario?.papel !== 'LEITOR' && (
                <td style={{ padding: '10px', border: '1px solid #ccc' }}>
                  <button onClick={() => handleExcluir(livro.id)} style={{ background: '#dc3545', color: 'white', border: 'none', cursor: 'pointer', padding: '5px 10px' }}>Excluir</button>
                </td>
              )}
            </tr>
          ))}
          {livros.length === 0 && (
            <tr><td colSpan="5" style={{ padding: '10px', textAlign: 'center' }}>Nenhum livro cadastrado ainda.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Livros;