import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  // Segurança CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use o método POST.' });

  const { acao, email, password, nome } = req.body;

  try {
    // CADASTRAR NOVO USUÁRIO
    if (acao === 'cadastro') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nome } }
      });
      if (error) return res.status(400).json({ erro: error.message });
      return res.status(201).json({ mensagem: 'Cadastro realizado!', session: data.session });
    }

    // FAZER LOGIN
    if (acao === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
      return res.status(200).json({
        token: data.session.access_token,
        usuario: data.user.user_metadata?.nome || data.user.email
      });
    }

    return res.status(400).json({ erro: 'Ação inválida.' });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
}
