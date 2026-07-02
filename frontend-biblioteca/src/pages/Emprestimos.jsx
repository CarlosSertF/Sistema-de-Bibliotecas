import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Emprestimos() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [livros, setLivros] = useState([]);
  const [leitores, setLeitores] = useState([]);
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  // Estados para o formulário
  const [leitorId, setLeitorId] = useState('');
  const [livroId, setLivroId] = useState('');
  const [dataPrevista, setDataPrevista] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      // Busca empréstimos, livros e leitores ao mesmo tempo
      const [resEmprestimos, resLivros, resLeitores] = await Promise.all([
        api.get('/emprestimos'),
        api.get('/livros'),
        api.get('/leitores')
      ]);
      
      setEmprestimos(resEmprestimos.data);
      setLivros(resLivros.data);
      setLeitores(resLeitores.data);
    } catch (err) {
      setErro('Erro ao carregar as informações do sistema.');
    }
  };

  const handleEmprestar = async (e) => {
    e.preventDefault();
    try {
      await api.post('/emprestimos', {
        leitor_id: parseInt(leitorId),
        livro_id: parseInt(livroId),
        data_prevista_devolucao: dataPrevista
      });
      
      // Limpa os campos e recarrega a tabela
      setLeitorId(''); setLivroId(''); setDataPrevista('');
      carregarDados();
    } catch (err) {
      alert(err.response?.data?.erro || 'Erro ao registrar empréstimo.');
    }
  };

  const handleDevolver = async (id) => {
    if (window.confirm('Confirmar devolução deste livro?')) {
      try {
        await api.patch(`/emprestimos/${id}/devolver`);
        carregarDados();
      } catch (err) {
        alert(err.response?.data?.erro || 'Erro ao registrar devolução.');
      }
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: '20px' }}>
        ⬅ Voltar ao Dashboard
      </button>
      
      <h2>Empréstimos e Devoluções</h2>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}

      {/* Formulário de Novo Empréstimo */}
      <div style={{ background: '#f4f4f4', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Registrar Novo Empréstimo</h3>
        <form onSubmit={handleEmprestar} style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          
          <select value={leitorId} onChange={e => setLeitorId(e.target.value)} required style={{ padding: '5px' }}>
            <option value="">Selecione o Leitor...</option>
            {leitores.map(leitor => (
              <option key={leitor.id} value={leitor.id}>{leitor.nome}</option>
            ))}
          </select>

          <select value={livroId} onChange={e => setLivroId(e.target.value)} required style={{ padding: '5px' }}>
            <option value="">Selecione o Livro...</option>
            {livros.map(livro => (
              <option key={livro.id} value={livro.id}>
                {livro.titulo} (Disp: {livro.qtd_disponivel})
              </option>
            ))}
          </select>

          <input 
            type="date" 
            value={dataPrevista} 
            onChange={e => setDataPrevista(e.target.value)} 
            required 
            style={{ padding: '5px' }}
          />

          <button type="submit" style={{ background: '#007bff', color: 'white', border: 'none', padding: '7px 15px', cursor: 'pointer' }}>
            Emprestar
          </button>
        </form>
      </div>

      {/* Lista de Empréstimos */}
      <h3>Histórico de Empréstimos</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ background: '#ddd' }}>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>ID Empréstimo</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>ID Leitor</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>ID Livro</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Previsão</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Status</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {emprestimos.map(emp => (
            <tr key={emp.id}>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{emp.id}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{emp.leitor_id}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{emp.livro_id}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>
                {new Date(emp.data_prevista_devolucao).toLocaleDateString('pt-BR')}
              </td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>
                <span style={{ 
                  color: emp.status === 'DEVOLVIDO' ? 'green' : 
                         emp.status === 'ATRASADO' ? 'red' : 'orange',
                  fontWeight: 'bold'
                }}>
                  {emp.status}
                </span>
              </td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>
                {emp.status !== 'DEVOLVIDO' && (
                  <button onClick={() => handleDevolver(emp.id)} style={{ background: '#28a745', color: 'white', border: 'none', cursor: 'pointer', padding: '5px 10px' }}>
                    Devolver
                  </button>
                )}
              </td>
            </tr>
          ))}
          {emprestimos.length === 0 && (
            <tr><td colSpan="6" style={{ padding: '10px', textAlign: 'center' }}>Nenhum empréstimo registrado.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Emprestimos;