# Ativação do Supabase Auth

O catálogo funciona sem configuração externa. Cadastro, login e Minha conta usam o Supabase Auth e só são ativados quando as duas variáveis públicas abaixo são fornecidas.

## 1. Criar e configurar o projeto

1. Crie um projeto em [Supabase](https://supabase.com/dashboard).
2. Em **Authentication > Providers**, mantenha **Email** habilitado.
3. Escolha se o cadastro exigirá confirmação de e-mail. A interface já trata os dois fluxos.
4. Em **Authentication > URL Configuration**, informe a URL publicada em **Site URL** e adicione estas URLs de redirecionamento:
   - `http://localhost:8000/minha-conta.html`
   - `https://SEU-DOMINIO/minha-conta.html`
5. Em **Project Settings > API**, copie somente a URL do projeto e a chave pública `anon`/`publishable`.

Nunca use a chave `service_role` no navegador. Ela é privada e não deve ser adicionada ao frontend nem ao repositório.

## 2. Configuração local

Copie `env.example.js` para `env.js` e preencha:

```js
window.DV_ENV = {
  SUPABASE_URL: 'https://SEU-PROJETO.supabase.co',
  SUPABASE_ANON_KEY: 'SUA_CHAVE_PUBLICA_ANON'
};
```

O arquivo `env.js` está no `.gitignore`. Sirva a pasta por HTTP, por exemplo:

```powershell
python -m http.server 8000 --directory Dona-vaidosa
```

Abra `http://localhost:8000`. A sessão é persistida e renovada pelo cliente oficial do Supabase.

## 3. Deploy

Configure `SUPABASE_URL` e `SUPABASE_ANON_KEY` como variáveis públicas no provedor e gere `env.js` durante o build/deploy, antes de publicar os arquivos estáticos. O resultado precisa definir `window.DV_ENV` no mesmo formato acima.

Cadastre a URL final em **Site URL** e **Redirect URLs** no Supabase. Não exponha `service_role`, senha do banco ou qualquer chave privada.

## Checklist de ativação

- Criar conta com nome, e-mail e senhas coincidentes.
- Confirmar o e-mail, quando essa opção estiver ativa.
- Entrar e recarregar `minha-conta.html` para confirmar a persistência.
- Abrir `minha-conta.html` sem sessão e verificar o redirecionamento.
- Usar **Sair** e confirmar que a área protegida não abre mais.
