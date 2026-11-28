(function(){
  const config=window.DV_CONFIG?.supabase||{};
  const configured=Boolean(config.url&&config.anonKey);
  const client=configured&&window.supabase?.createClient?window.supabase.createClient(config.url,config.anonKey,{
    auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
  }):null;

  window.DV_AUTH={
    client,
    configured,
    async session(){
      if(!client)return null;
      const {data}=await client.auth.getSession();
      return data.session;
    },
    message(error){
      const value=String(error?.message||error||'').toLowerCase();
      if(value.includes('invalid login'))return 'E-mail ou senha incorretos.';
      if(value.includes('already registered'))return 'Este e-mail já possui uma conta.';
      if(value.includes('password'))return 'A senha precisa ter pelo menos 6 caracteres.';
      if(value.includes('email'))return 'Informe um e-mail válido.';
      return 'Não foi possível concluir agora. Tente novamente em instantes.';
    }
  };
})();
