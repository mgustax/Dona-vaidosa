# Dona Vaidosa — ativação do e-commerce

## Estado atual

O projeto inicia em `mode: 'demo'` dentro de `commerce.js`. Cadastro, login, recuperação de senha, carrinho, checkout e pedidos funcionam no navegador com dados fictícios. Nenhuma cobrança real é realizada.

Não use dados pessoais reais no modo demonstração. O `localStorage` é usado apenas para permitir que a jornada seja avaliada sem backend.

## Serviços recomendados para produção

### Identidade e pedidos: Supabase

1. Crie um projeto no Supabase.
2. Execute `supabase-schema.sql` no SQL Editor.
3. Ative confirmação de e-mail e configure SMTP próprio para cadastro e recuperação de senha.
4. Substitua o adaptador demonstrativo de conta em `commerce.js` pelo Supabase Auth.
5. Ao criar pedidos, valide o JWT da cliente na função serverless e grave `user_id` para que a política RLS permita consultar apenas os próprios pedidos.

A `service_role` ignora RLS e deve existir somente nas variáveis protegidas das funções serverless. Nunca a exponha no frontend.

### Pagamentos: Mercado Pago Checkout Pro

As funções `api/create-checkout.js` e `api/mercadopago-webhook.js` demonstram a separação entre frontend e provedor:

- o servidor recalcula os preços a partir do catálogo;
- uma chave de idempotência evita pedidos duplicados;
- o cartão é informado no ambiente do Mercado Pago;
- o webhook valida a assinatura, consulta o pagamento no provedor e atualiza o pedido;
- estados aprovado, pendente e recusado são tratados pela interface.

Crie uma aplicação no painel do Mercado Pago e teste primeiro com credenciais de teste.

## Variáveis no painel da hospedagem

Cadastre diretamente no painel da Vercel, Netlify ou provedor equivalente. Não crie `.env` no projeto.

```text
MERCADO_PAGO_ACCESS_TOKEN
MERCADO_PAGO_WEBHOOK_SECRET
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
SITE_URL
```

Depois de validar o sandbox, altere `mode` para `live` em `commerce.js`, conecte o adaptador real de autenticação e publique as funções em HTTPS.

## Dados que ainda faltam para vendas reais

- SKUs, preços e estoque oficiais por cor e tamanho.
- Regras reais de frete ou integração com transportadora.
- Política comercial para retirada em loja. A opção permanece desativada.
- Conta de vendedor e credenciais do Mercado Pago.
- Projeto Supabase, SMTP e URLs autorizadas de recuperação de senha.
- Termos de uso, política de privacidade, trocas e dados fiscais da loja.

## Rodar localmente

Não há dependências, banco local, ambiente Python virtual ou instalação necessária.

```powershell
python -m http.server 4173
```

Acesse `http://127.0.0.1:4173/`. O Python é usado somente como servidor estático opcional, não como parte da aplicação.

## Referências técnicas

- Mercado Pago Checkout Pro: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/overview
- Preferências de pagamento: https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-pro-preferences/overview
- Webhooks: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/resources/notifications/webhooks
- Supabase Auth: https://supabase.com/docs/guides/auth
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
