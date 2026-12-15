# Sempre Limpa JR — Site

Site/blog da Sempre Limpa JR (serviços profissionais de limpeza no Algarve), com pedido de orçamento por WhatsApp (+351 960 457 120) e e-mail (joannaportugal.2024@gmail.com).

## Estrutura

```
index.html              Página principal
assets/css/style.css    Estilos
assets/js/script.js     Funcionalidades (formulário, menu)
assets/images/          Logótipo e fotografias
assets/icons/           Favicon
api/orcamento.js        Endpoint opcional de pedidos (Vercel)
vercel.json             Configuração do Vercel
```

## Testar localmente

Abra `index.html` no navegador, ou sirva a pasta: `npx serve .`

## Publicar no GitHub

1. Crie um repositório novo no GitHub (ex.: `sempre-limpa-jr`).
2. Envie todos os ficheiros desta pasta (upload pela página do repositório ou `git push`).
3. Opcional — GitHub Pages: Settings → Pages → Branch `main` → Save.

## Publicar no Vercel

1. Em vercel.com, **Add New → Project** e importe o repositório do GitHub.
2. Framework Preset: **Other**. Não é preciso comando de build.
3. **Deploy**. Cada `git push` publica uma nova versão automaticamente.

## Pedidos de orçamento e base de dados

Por omissão, o formulário envia o pedido por WhatsApp ou e-mail — funciona sem backend.
Para também guardar os pedidos numa base de dados:

1. Crie um destino (ex.: tabela no Supabase, Google Sheets via Make/Zapier) e obtenha um URL de webhook.
2. No Vercel, em Settings → Environment Variables, defina `ORCAMENTO_WEBHOOK_URL` com esse URL.
3. Em `assets/js/script.js`, mude `BACKEND_ATIVO` para `true` e ligue `enviarParaBackend(dados)` ao envio do formulário.

Sem o passo 2, o endpoint `/api/orcamento` responde 501 e nada é guardado — não há simulação de armazenamento.

## Segurança

Nunca coloque palavras-passe, chaves privadas ou tokens nos ficheiros do repositório. Segredos vivem apenas nas Environment Variables do Vercel.
