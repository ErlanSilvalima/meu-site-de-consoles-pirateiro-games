import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  // Segurança CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // Verifica se o cliente enviou o Token de Login válido
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ erro: 'Acesso negado. Faça login primeiro.' });
  }

  const token = authHeader.replace('Bearer ', '');
  const { data: userData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !userData.user) {
    return res.status(401).json({ erro: 'Sessão expirada ou inválida.' });
  }

  try {
    // 1. GET - Listar consoles
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('consoles')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }

    // 2. POST - Criar console
    if (req.method === 'POST') {
      const { nome, marca, preco, imagem_url } = req.body;
      if (!nome || !marca || !preco) {
        return res.status(400).json({ erro: 'Preencha nome, marca e preço.' });
      }
      const { data, error } = await supabase
        .from('consoles')
        .insert([{ nome, marca, preco: parseFloat(preco), imagem_url }])
        .select();
      if (error) throw error;
      return res.status(201).json(data);
    }

    // 3. PUT - Atualizar console
    if (req.method === 'PUT') {
      const { id, nome, marca, preco, imagem_url } = req.body;
      if (!id) return res.status(400).json({ erro: 'ID obrigatório.' });
      const { data, error } = await supabase
        .from('consoles')
        .update({ nome, marca, preco: parseFloat(preco), imagem_url })
        .eq('id', id)
        .select();
      if (error) throw error;
      return res.status(200).json(data);
    }

    // 4. DELETE - Excluir console
    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) return res.status(400).json({ erro: 'ID obrigatório.' });
      const { error } = await supabase.from('consoles').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ mensagem: 'Console excluído!' });
    }

    return res.status(405).json({ erro: 'Método não permitido.' });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
}
