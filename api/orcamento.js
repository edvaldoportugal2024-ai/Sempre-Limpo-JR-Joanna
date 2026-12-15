// Pedido de orçamento: gera PDF da proposta e, se houver serviço de e-mail
// configurado (RESEND_API_KEY), envia para a Sempre Limpa JR e para o cliente.
// Sem chave, devolve o PDF para descarregar — nada é simulado.
function esc(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)').replace(/[^\x20-\x7E]/g,c=>({'á':'a','à':'a','â':'a','ã':'a','é':'e','ê':'e','í':'i','ó':'o','ô':'o','õ':'o','ú':'u','ç':'c','Á':'A','À':'A','Â':'A','Ã':'A','É':'E','Ê':'E','Í':'I','Ó':'O','Ô':'O','Õ':'O','Ú':'U','Ç':'C','—':'-','–':'-'}[c]||''));}
function gerarPdf(d){
  const linhas=[
    ['Sempre Limpa JR',20],['Servicos Profissionais de Limpeza - Algarve',11],
    ['Cuidamos do seu espaco com qualidade, organizacao e confianca.',11],['',11],
    ['Proposta / Pedido de Orcamento',16],['',11],
    ['Nome / Empresa: '+(d.nome||''),12],['Contacto: '+(d.contacto||'-'),12],
    ['Tipo de espaco: '+(d.tipo||''),12],['Localidade: '+(d.localidade||'')+' (Algarve)',12],
    ['Frequencia: '+(d.frequencia||'-'),12],['Area aproximada: '+(d.area||'-'),12],
    ['Horario preferido: '+(d.horario||'-'),12],['Produtos: '+(d.produtos||'-'),12],
    ['Servicos pretendidos: '+(d.servicos||'-'),12],['',11],
    ['Detalhes: '+(d.mensagem||'-'),12],['',11],
    ['Condicoes: orcamento final confirmado apos avaliacao do espaco.',11],
    ['Para confirmar o servico, responda a este e-mail ou assine abaixo',11],
    ['e devolva uma copia para joannaportugal.2024@gmail.com.',11],['',11],
    ['Contacto Sempre Limpa JR: +351 960 457 120',12],['',11],['',11],
    ['Assinatura do cliente: ________________________________',12],['',11],
    ['Data: ____/____/________',12]
  ];
  let y=790, conteudo='';
  for(const [t,size] of linhas){ if(t) conteudo+=`BT /F1 ${size} Tf 50 ${y} Td (${esc(t)}) Tj ET\n`; y-=size+9; }
  const objetos=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(conteudo)} >>\nstream\n${conteudo}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  let pdf='%PDF-1.4\n'; const offsets=[];
  objetos.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf)); pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});
  const xref=Buffer.byteLength(pdf);
  pdf+=`xref\n0 ${objetos.length+1}\n0000000000 65535 f \n`+offsets.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
  pdf+=`trailer\n<< /Size ${objetos.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf,'latin1');
}
export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({erro:'Metodo nao permitido'});
  const d=req.body||{};
  if(!d.nome||!d.tipo||!d.localidade) return res.status(400).json({erro:'Campos obrigatorios em falta.'});
  const pdf=gerarPdf(d);
  const chave=process.env.RESEND_API_KEY;
  let emailEnviado=false;
  if(chave){
    const destinatarios=['joannaportugal.2024@gmail.com'];
    if(d.contacto&&d.contacto.includes('@')) destinatarios.push(d.contacto.trim());
    const r=await fetch('https://api.resend.com/emails',{method:'POST',
      headers:{Authorization:`Bearer ${chave}`,'Content-Type':'application/json'},
      body:JSON.stringify({from:process.env.EMAIL_FROM||'Sempre Limpa JR <onboarding@resend.dev>',
        to:destinatarios,subject:`Pedido de orcamento - ${d.tipo} em ${d.localidade}`,
        text:`Novo pedido de orcamento de ${d.nome}. Proposta em PDF em anexo.`,
        attachments:[{filename:'proposta-sempre-limpa-jr.pdf',content:pdf.toString('base64')}]})});
    emailEnviado=r.ok;
  }
  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Disposition','attachment; filename="proposta-sempre-limpa-jr.pdf"');
  res.setHeader('X-Email-Enviado',emailEnviado?'sim':'nao');
  return res.status(200).send(pdf);
}
