(async function(){
  const main=document.querySelector('#account-main');
  if(!window.DV_AUTH.configured){location.replace('./autenticacao.html?modo=entrar&erro=configuracao');return;}
  const session=await window.DV_AUTH.session();
  if(!session){location.replace('./autenticacao.html?modo=entrar&erro=sessao');return;}
  const user=session.user;
  const fullName=user.user_metadata?.full_name||'Cliente Dona Vaidosa';
  document.querySelector('#account-name').textContent=fullName.split(/\s+/)[0];
  document.querySelector('#account-full-name').textContent=fullName;
  document.querySelector('#account-email').textContent=user.email;
  document.querySelector('#account-loading').hidden=true;
  document.querySelector('#account-content').hidden=false;
  main.setAttribute('aria-busy','false');
  document.querySelector('#account-signout').addEventListener('click',async event=>{
    const button=event.currentTarget;button.disabled=true;button.textContent='Saindo…';
    const {error}=await window.DV_AUTH.client.auth.signOut();
    if(error){button.disabled=false;button.textContent='Sair';document.querySelector('#account-status').textContent='Não foi possível sair agora. Tente novamente.';return;}
    location.replace('./index.html');
  });
})();
