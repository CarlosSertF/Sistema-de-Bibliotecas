import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Usuario() {
  const navigate = useNavigate();

  // 1. Estados para armazenar o que for digitado no formulário
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [papel, setPapel] = useState(''); // Vai guardar 'ADMIN' ou 'BIBLIOTECARIO'
  
  // Estados para feedback visual
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  // 2. Função que dispara ao clicar em "Salvar"
  const handleCadastrar = async (e) => {
    e.preventDefault(); // Evita que a página recarregue
    setMensagem('');
    setErro('');

    try {
      // Envia os dados para a rota que criamos no authController
      // Atenção: Confirme se a rota no seu authRoutes.js é exatamente '/auth/registrar'
      await api.post('/auth/registrar', { 
        nome, 
        email, 
        senha, 
        papel 
      });
      
      setMensagem(`O ${papel === 'ADMIN' ? 'Administrador' : 'Bibliotecário'} ${nome} foi cadastrado com sucesso!`);
      
      // Limpa os campos do formulário após o sucesso
      setNome(''); setEmail(''); setSenha(''); setPapel('');
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao cadastrar funcionário.');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: '20px' }}>
        ⬅ Voltar ao Dashboard
      </button>
      
      <h2>Gerenciamento de Usuários (Staff)</h2>

      {/* Avisos de Sucesso ou Erro */}
      {mensagem && <p style={{ color: 'green', fontWeight: 'bold' }}>{mensagem}</p>}
      {erro && <p style={{ color: 'red', fontWeight: 'bold' }}>{erro}</p>}

      {/* 3. Formulário de Cadastro */}
      <div style={{ background: '#f4f4f4', padding: '15px', borderRadius: '8px', marginBottom: '20px', marginTop: '20px' }}>
        <h3>Cadastrar Novo Funcionário</h3>
        <form onSubmit={handleCadastrar} style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap', marginTop: '10px' }}>
          
          <input 
            type="text" 
            placeholder="Nome completo" 
            value={nome} 
            onChange={e => setNome(e.target.value)} 
            required 
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', flex: 1, minWidth: '200px' }}
          />
          
          <input 
            type="email" 
            placeholder="E-mail" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', flex: 1, minWidth: '200px' }}
          />
          
          <input 
            type="password" 
            placeholder="Senha Temporária" 
            value={senha} 
            onChange={e => setSenha(e.target.value)} 
            required 
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', flex: 1, minWidth: '150px' }}
          />
          
          {/* Menu Dropdown para restringir a escolha de perfil */}
          <select 
            value={papel} 
            onChange={e => setPapel(e.target.value)} 
            required 
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '150px' }}
          >
            <option value="">Selecione o Perfil...</option>
            <option value="ADMIN">Administrador</option>
            <option value="BIBLIOTECARIO">Bibliotecário</option>
          </select>

          <button type="submit" style={{ background: '#343a40', color: 'white', border: 'none', padding: '9px 20px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>
            Cadastrar
          </button>
        </form>
      </div>
    </div>
  );
}

export default Usuario;