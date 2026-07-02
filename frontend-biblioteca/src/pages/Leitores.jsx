import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Leitores() {
  const [leitores, setLeitores] = useState([]);
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  // Estados para o formulário
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cpfRa, setCpfRa] = useState(''); // Novo estado para CPF/RA
  const [senha, setSenha] = useState(''); // Novo estado para Senha
  const [telefone, setTelefone] = useState('');

  useEffect(() => {
    carregarLeitores();
  }, []);

  const carregarLeitores = async () => {
    try {
      const response = await api.get('/leitores');
      setLeitores(response.data);
    } catch (err) {
      setErro('Erro ao carregar a lista de leitores.');
    }
  };

  const handleCadastrar = async (e) => {
    e.preventDefault();
    try {
      // Enviando todos os dados necessários para o seu Controller
      await api.post('/leitores', { 
        nome, 
        email, 
        senha, 
        cpf_ra: cpfRa, 
        telefone 
      });
      
      // Limpa os campos e recarrega a tabela
      setNome(''); setEmail(''); setCpfRa(''); setSenha(''); setTelefone('');
      carregarLeitores();
    } catch (err) {
      alert(err.response?.data?.erro || 'Erro ao cadastrar leitor.');
    }
  };

  const handleToggleStatus = async (id, statusAtual) => {
  const novoStatus = statusAtual === 'ATIVO' ? 'INATIVO' : 'ATIVO';
  
  // ADICIONE ESTA LINHA:
  console.log("URL sendo chamada:", `/leitores/${id}/status`);

  try {
    await api.put(`/leitores/${id}/status`, { status: novoStatus });
    carregarLeitores();
  } catch (err) {
    console.error("Erro completo:", err); // Isso vai nos mostrar o erro detalhado
    alert(err.response?.data?.erro || 'Erro ao alterar status.');
  }
};

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: '20px' }}>
        ⬅ Voltar ao Dashboard
      </button>
      
      <h2>Gerenciamento de Leitores</h2>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}

      {/* Formulário de Cadastro */}
      <div style={{ background: '#f4f4f4', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Cadastrar Novo Leitor</h3>
        {/* Adicionado flexWrap para não quebrar a tela se tiver muitos campos */}
        <form onSubmit={handleCadastrar} style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="text" placeholder="Nome completo" value={nome} onChange={e => setNome(e.target.value)} required />
          <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="text" placeholder="CPF ou RA" value={cpfRa} onChange={e => setCpfRa(e.target.value)} required />
          <input type="password" placeholder="Senha" value={senha} onChange={e => setSenha(e.target.value)} required />
          <input type="text" placeholder="Telefone" value={telefone} onChange={e => setTelefone(e.target.value)} required />
          <button type="submit" style={{ background: '#007bff', color: 'white', border: 'none', padding: '5px 15px', cursor: 'pointer' }}>Salvar</button>
        </form>
      </div>

      {/* Lista de Leitores */}
      <h3>Leitores Cadastrados</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ background: '#ddd' }}>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>ID</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Nome</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>CPF/RA</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>E-mail</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Telefone</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Status</th>
            <th style={{ padding: '10px', border: '1px solid #ccc' }}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {leitores.map(leitor => (
            <tr key={leitor.id}>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{leitor.id}</td>
              {/* Ajuste importante: Buscando nome e email dentro do objeto 'usuario' */}
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{leitor.usuario?.nome}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{leitor.cpf_ra}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{leitor.usuario?.email}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{leitor.telefone}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>{leitor.status}</td>
              <td style={{ padding: '10px', border: '1px solid #ccc' }}>
                <button 
                  onClick={() => handleToggleStatus(leitor.id, leitor.status)} 
                  style={{ 
                    background: leitor.status === 'ATIVO' ? '#dc3545' : '#28a745', 
                    color: 'white', 
                    border: 'none', 
                    cursor: 'pointer', 
                    padding: '5px 10px' 
                  }}
                >
                  {leitor.status === 'ATIVO' ? 'Inativar' : 'Ativar'}
                </button>  
              </td>
            </tr>
          ))}
          {leitores.length === 0 && (
            <tr><td colSpan="7" style={{ padding: '10px', textAlign: 'center' }}>Nenhum leitor encontrado.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Leitores;