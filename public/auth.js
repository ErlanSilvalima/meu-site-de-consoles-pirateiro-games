// Se já estiver logado, redireciona direto para a loja
if (localStorage.getItem('token')) {
  window.location.href = 'loja.html';
}

const msg = document.getElementById('mensagem-auth');

function mudarAba(aba) {
  msg.innerText = '';
  document.getElementById('form-login').classList.toggle('oculto', aba !== 'login');
  document.getElementById('form-cadastro').classList.toggle('oculto', aba !== 'cadastro');
  document.getElementById('aba-login').classList.toggle('ativa', aba === 'login');
  document.getElementById('aba-cadastro').classList.toggle('ativa', aba === 'cadastro');
}

// Enviar Login
document.getElementById('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.innerText = 'Verificando...';

  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      acao: 'login',
      email: document.getElementById('login-email').value,
      password: document.getElementById('login-senha').value
    })
  });

  const dados = await res.json();
  if (!res.ok) {
    msg.innerText = dados.erro;
    return;
  }

  localStorage.setItem('token', dados.token);
  localStorage.setItem('usuario', dados.usuario);
  window.location.href = 'loja.html';
});

// Enviar Cadastro
document.getElementById('form-cadastro').addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.innerText = 'Criando conta...';

  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      acao: 'cadastro',
      nome: document.getElementById('cad-nome').value,
      email: document.getElementById('cad-email').value,
      password: document.getElementById('cad-senha').value
    })
  });

  const dados = await res.json();
  if (!res.ok) {
    msg.innerText = dados.erro;
    return;
  }

  msg.style.color = '#04d361';
  msg.innerText = 'Conta criada! Faça login para entrar.';
  setTimeout(() => mudarAba('login'), 1500);
});
