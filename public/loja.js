const token = localStorage.getItem('token');

if (!token) {
  window.location.href = 'index.html';
}

document.getElementById('nome-usuario').innerText = localStorage.getItem('usuario') || 'Cliente';

const API_URL = '/api/consoles';
const headersAuth = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
};

function sair() {
  localStorage.clear();
  window.location.href = 'index.html';
}

// 1. GET - Carregar consoles
async function carregarConsoles() {
  const lista = document.getElementById('lista-consoles');
  lista.innerHTML = '<p>Buscando consoles no banco de dados...</p>';

  try {
    const res = await fetch(API_URL, { method: 'GET', headers: headersAuth });
    const dados = await res.json();

    if (res.status === 401) {
      alert('Sua sessão expirou. Faça login novamente.');
      return sair();
    }

    if (!res.ok) {
      lista.innerHTML = `<p style="color: #ff6b6b; background: #2d1a1a; padding: 15px; border-radius: 8px;">
        <strong>Erro ao carregar:</strong> ${dados.erro || JSON.stringify(dados)}
      </p>`;
      return;
    }

    if (dados.length === 0) {
      lista.innerHTML = '<p>Nenhum console cadastrado ainda. Adicione o primeiro acima!</p>';
      return;
    }

    lista.innerHTML = '';
    dados.forEach(item => {
      const img = item.imagem_url || 'https://placeholder.com';
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div>
          <img src="${img}" alt="${item.nome}">
          <span class="marca">${item.marca}</span>
          <h3>${item.nome}</h3>
          <p class="preco">R$ ${Number(item.preco).toFixed(2)}</p>
        </div>
        <div class="card-acoes">
          <button class="btn-editar" onclick='prepararEdicao(${JSON.stringify(item)})'>Editar</button>
          <button class="btn-excluir" onclick="deletarConsole(${item.id})">Excluir</button>
        </div>
      `;
      lista.appendChild(card);
    });
  } catch (err) {
    lista.innerHTML = `<p style="color: #ff6b6b;">Falha de conexão com a API: ${err.message}</p>`;
  }
}

// 2. POST e PUT - Salvar ou Editar
document.getElementById('console-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('console-id').value;
  const dados = {
    nome: document.getElementById('nome').value,
    marca: document.getElementById('marca').value,
    preco: document.getElementById('preco').value,
    imagem_url: document.getElementById('imagem_url').value
  };

  if (id) dados.id = id;

  try {
    const res = await fetch(API_URL, {
      method: id ? 'PUT' : 'POST',
      headers: headersAuth,
      body: JSON.stringify(dados)
    });

    const resposta = await res.json();

    if (!res.ok) {
      alert('Erro ao salvar: ' + (resposta.erro || JSON.stringify(resposta)));
      return;
    }

    alert(id ? 'Console atualizado com sucesso!' : 'Console cadastrado com sucesso!');
    resetarFormulario();
    carregarConsoles();
  } catch (err) {
    alert('Erro de conexão ao tentar salvar: ' + err.message);
  }
});

// 3. DELETE - Remover
async function deletarConsole(id) {
  if (!confirm('Deseja excluir este console?')) return;

  try {
    const res = await fetch(`${API_URL}?id=${id}`, { method: 'DELETE', headers: headersAuth });
    const resposta = await res.json();

    if (!res.ok) {
      alert('Erro ao excluir: ' + (resposta.erro || JSON.stringify(resposta)));
      return;
    }

    carregarConsoles();
  } catch (err) {
    alert('Erro de conexão ao excluir: ' + err.message);
  }
}

function prepararEdicao(item) {
  document.getElementById('console-id').value = item.id;
  document.getElementById('nome').value = item.nome;
  document.getElementById('marca').value = item.marca;
  document.getElementById('preco').value = item.preco;
  document.getElementById('imagem_url').value = item.imagem_url || '';
  document.getElementById('form-titulo').innerText = `Editando: ${item.nome}`;
  document.getElementById('btn-cancelar').classList.remove('oculto');
}

function resetarFormulario() {
  document.getElementById('console-form').reset();
  document.getElementById('console-id').value = '';
  document.getElementById('form-titulo').innerText = 'Adicionar Novo Console';
  document.getElementById('btn-cancelar').classList.add('oculto');
}

document.getElementById('btn-cancelar').addEventListener('click', resetarFormulario);

carregarConsoles();

