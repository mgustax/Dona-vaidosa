(function(){
  const login=document.querySelector('#login-panel');
  const register=document.querySelector('#register-panel');
  const tabs={entrar:document.querySelector('#tab-login'),cadastro:document.querySelector('#tab-register')};
  const message=document.querySelector('#auth-message');
  const setup=document.querySelector('#auth-setup');

  const showMode=mode=>{
    const registering=mode==='cadastro';
    login.hidden=registering;register.hidden=!registering;
    tabs.entrar.setAttribute('aria-selected',String(!registering));tabs.cadastro.setAttribute('aria-selected',String(registering));
    tabs.entrar.tabIndex=registering?-1:0;tabs.cadastro.tabIndex=registering?0:-1;
    history.replaceState(null,'',`?modo=${registering?'cadastro':'entrar'}`);
    message.hidden=true;
  };
  tabs.entrar.addEventListener('click',()=>showMode('entrar'));
  tabs.cadastro.addEventListener('click',()=>showMode('cadastro'));

  const setMessage=(text,type='error')=>{message.textContent=text;message.dataset.type=type;message.hidden=false;};
  const setLoading=(form,loading)=>{form.setAttribute('aria-busy',String(loading));form.querySelectorAll('input,button').forEach(item=>item.disabled=loading);form.querySelector('.auth-submit').classList.toggle('is-loading',loading);};
  const clearErrors=form=>form.querySelectorAll('.field-error').forEach(item=>item.textContent='');
  const fieldError=(form,name,text)=>{form.querySelector(`[data-error-for="${name}"]`).textContent=text;};
  const validEmail=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  login.addEventListener('submit',async event=>{
    event.preventDefault();clearErrors(login);message.hidden=true;
    const data=Object.fromEntries(new FormData(login));let valid=true;
    if(!validEmail(data.email)){fieldError(login,'email','Informe um e-mail válido.');valid=false;}
    if(data.password.length<6){fieldError(login,'password','Informe sua senha com pelo menos 6 caracteres.');valid=false;}
    if(!valid)return;
    if(!window.DV_AUTH.configured){setMessage('A autenticação ainda não foi configurada. Consulte o guia do projeto.');return;}
    setLoading(login,true);
    const {error}=await window.DV_AUTH.client.auth.signInWithPassword({email:data.email,password:data.password});
    setLoading(login,false);
    if(error){setMessage(window.DV_AUTH.message(error));return;}
    location.replace('./minha-conta.html');
  });

  register.addEventListener('submit',async event=>{
    event.preventDefault();clearErrors(register);message.hidden=true;
    const data=Object.fromEntries(new FormData(register));let valid=true;
    if(data.name.trim().length<2){fieldError(register,'name','Informe seu nome.');valid=false;}
    if(!validEmail(data.email)){fieldError(register,'email','Informe um e-mail válido.');valid=false;}
    if(data.password.length<6){fieldError(register,'password','Use pelo menos 6 caracteres.');valid=false;}
    if(data.password!==data.passwordConfirm){fieldError(register,'passwordConfirm','As senhas não coincidem.');valid=false;}
    if(!valid)return;
    if(!window.DV_AUTH.configured){setMessage('A autenticação ainda não foi configurada. Consulte o guia do projeto.');return;}
    setLoading(register,true);
    const {data:result,error}=await window.DV_AUTH.client.auth.signUp({email:data.email,password:data.password,options:{data:{full_name:data.name.trim()},emailRedirectTo:new URL('./minha-conta.html',location.href).href}});
    setLoading(register,false);
    if(error){setMessage(window.DV_AUTH.message(error));return;}
    if(result.session)location.replace('./minha-conta.html');
    else{register.reset();setMessage('Conta criada! Confira seu e-mail para confirmar o acesso.','success');}
  });

  window.DV_AUTH.session().then(session=>{if(session)location.replace('./minha-conta.html');});
  setup.hidden=window.DV_AUTH.configured;
  const requested=new URLSearchParams(location.search).get('modo');
  showMode(requested==='cadastro'?'cadastro':'entrar');
})();
