(function(){
  const roots=[...document.querySelectorAll('[data-account-nav]')];
  if(!roots.length)return;
  const icon='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"></circle><path d="M4.5 21a7.5 7.5 0 0 1 15 0"></path></svg>';

  const render=session=>roots.forEach(root=>{
    const authenticated=Boolean(session?.user);
    root.innerHTML=`<button class="account-trigger" type="button" aria-expanded="false" aria-haspopup="menu">${icon}<span>Minha conta</span></button><div class="account-popover" role="menu" hidden>${authenticated?`<p>Olá, <strong>${escapeHtml(session.user.user_metadata?.full_name||session.user.email.split('@')[0])}</strong></p><a role="menuitem" href="./minha-conta.html">Ver minha conta</a><button role="menuitem" type="button" data-header-signout>Sair</button>`:`<p><strong>Sua conta Dona Vaidosa</strong><span>Acompanhe seus dados com segurança.</span></p><a role="menuitem" href="./autenticacao.html?modo=entrar">Entrar</a><a role="menuitem" href="./autenticacao.html?modo=cadastro">Criar conta</a>`}</div>`;
    const trigger=root.querySelector('.account-trigger');
    const menu=root.querySelector('.account-popover');
    trigger.addEventListener('click',()=>toggle(root));
    root.querySelector('[data-header-signout]')?.addEventListener('click',async()=>{
      const button=root.querySelector('[data-header-signout]');
      button.disabled=true;
      await window.DV_AUTH.client.auth.signOut();
      location.href='./index.html';
    });
    menu.addEventListener('keydown',event=>{
      const items=[...menu.querySelectorAll('a,button:not(:disabled)')];
      const current=items.indexOf(document.activeElement);
      if(event.key==='ArrowDown'){event.preventDefault();items[(current+1)%items.length]?.focus();}
      if(event.key==='ArrowUp'){event.preventDefault();items[(current-1+items.length)%items.length]?.focus();}
    });
  });
  const escapeHtml=value=>String(value).replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const close=root=>{const button=root.querySelector('.account-trigger');root.querySelector('.account-popover').hidden=true;button.setAttribute('aria-expanded','false');};
  const toggle=root=>{
    roots.filter(item=>item!==root).forEach(close);
    const menu=root.querySelector('.account-popover');
    const opening=menu.hidden;
    menu.hidden=!opening;
    root.querySelector('.account-trigger').setAttribute('aria-expanded',String(opening));
    if(opening)menu.querySelector('a,button')?.focus();
  };
  document.addEventListener('click',event=>roots.forEach(root=>{if(!root.contains(event.target))close(root);}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')roots.forEach(root=>{if(!root.querySelector('.account-popover').hidden){close(root);root.querySelector('.account-trigger').focus();}});});

  window.DV_AUTH.session().then(render).catch(()=>render(null));
  window.DV_AUTH.client?.auth.onAuthStateChange((_event,session)=>render(session));
})();
