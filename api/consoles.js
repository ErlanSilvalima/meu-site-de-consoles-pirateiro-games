import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return res.status(500).json({ erro: 'Chaves SUPABASE_URL ou SUPABASE_SERVICE_KEY não encontradas na Vercel.' });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ erro: 'Acesso negado. Faça login primeiro.' });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !userData.user) {
      return res.status(401).json({ erro: 'Sessão inválida.' });
    }

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('consoles')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { nome, marca, preco, imagem_url } = req.body;
      const { data, error } = await supabase
        .from('consoles')
        .insert([{ nome, marca, preco: parseFloat(preco), imagem_url }])
        .select();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, nome, marca, preco, imagem_url } = req.body;
      const { data, error } = await supabase
        .from('consoles')
        .update({ nome, marca, preco: parseFloat(preco), imagem_url })
        .eq('id', id)
        .select();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      const { error } = await supabase.from('consoles').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ mensagem: 'Console excluído!' });
    }

    return res.status(405).json({ erro: 'Método não permitido.' });
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
}

