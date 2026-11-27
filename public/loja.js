const token = localStorage.getItem('token');

// Bloqueia acesso se não estiver logado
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
  const res = await fetch(API_URL, { method: 'GET', headers: headersAuth });
  if (res.status === 401) return sair();

  const consoles = await res.json();
  const lista = document.getElementById('lista-consoles');
  lista.innerHTML = '';

  consoles.forEach(item => {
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
}

// 2. POST e PUT - Criar ou Atualizar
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

  await fetch(API_URL, {
    method: id ? 'PUT' : 'POST',
    headers: headersAuth,
    body: JSON.stringify(dados)
  });

  resetarFormulario();
  carregarConsoles();
});

// 3. DELETE - Remover
async function deletarConsole(id) {
  if (!confirm('Deseja excluir este console?')) return;
  await fetch(`${API_URL}?id=${id}`, { method: 'DELETE', headers: headersAuth });
  carregarConsoles();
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
