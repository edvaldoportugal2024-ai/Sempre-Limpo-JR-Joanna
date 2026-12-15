// Endpoint de pedidos de orçamento (Vercel Serverless Function).
// NÃO guarda pedidos por si só: só reencaminha para o webhook configurado
// na variável de ambiente ORCAMENTO_WEBHOOK_URL (ex.: Make, Zapier, Supabase
// Edge Function ou um servidor próprio ligado a uma base de dados).
// Sem essa variável, responde 501 — nada é simulado nem guardado.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  const webhook = process.env.ORCAMENTO_WEBHOOK_URL;
  if (!webhook) return res.status(501).json({ erro: 'Backend ainda não configurado. Defina ORCAMENTO_WEBHOOK_URL no Vercel.' });
  const dados = req.body || {};
  if (!dados.nome || !dados.tipo || !dados.localidade) return res.status(400).json({ erro: 'Campos obrigatórios em falta.' });
  const r = await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...dados, recebidoEm: new Date().toISOString() }) });
  if (!r.ok) return res.status(502).json({ erro: 'Falha ao registar o pedido.' });
  return res.status(200).json({ ok: true });
}
