async function carregarConsoles() {
  const lista = document.getElementById('lista-consoles');
  lista.innerHTML = '<p>Carregando catálogo...</p>';

  const res = await fetch(API_URL, { method: 'GET', headers: headersAuth });
  if (res.status === 401) return sair();

  const dados = await res.json();

  if (!res.ok) {
    lista.innerHTML = `<p style="color: #ff6b6b;">Erro do servidor: ${dados.erro || JSON.stringify(dados)}</p>`;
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
}
