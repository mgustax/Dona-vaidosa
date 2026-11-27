(function(){
  const categories=[
    {id:'festas',label:'Festas',prefix:'Sandália',base:219.90,names:['Gala','Cristal','Celebra','Aurora','Jóia','Belle','Pérola','Estrela','Lumi','Majestic'],colors:[['Champagne','#d9bea0'],['Prata','#bfc0c5'],['Vinho','#6d243f']]},
    {id:'rasteiras',label:'Rasteiras',prefix:'Rasteira',base:99.90,names:['Solar','Brisa','Maré','Nativa','Serena','Duna','Leve','Jardim','Cora','Essencial'],colors:[['Preto','#171217'],['Natural','#c5a47e'],['Caramelo','#9c5d35']]},
    {id:'sandalias',label:'Sandálias',prefix:'Sandália',base:169.90,names:['Essenza','Lumière','Bella','Íris','Nobre','Amora','Vitta','Elegance','Chérie','Sublime'],colors:[['Preto','#171217'],['Nude','#c99b86'],['Roxo','#713477']]},
    {id:'tamancos',label:'Tamancos',prefix:'Tamanco',base:149.90,names:['Urban','Moca','Siena','Café','Lótus','Confort','Mila','Terra','Vintage','Leve'],colors:[['Caramelo','#9c5d35'],['Preto','#171217'],['Areia','#c9b59d']]},
    {id:'papetes',label:'Papetes',prefix:'Papete',base:129.90,names:['Move','Street','Cloud','Flex','Up','Wave','Joy','Active','City','Glow'],colors:[['Preto','#171217'],['Off White','#e8e0d5'],['Rosa','#c97d91']]},
    {id:'tenis',label:'Tênis',prefix:'Tênis',base:179.90,names:['Pulse','Urban','Cloud','Move','Street','Fresh','Light','Daily','Energy','Glow'],colors:[['Branco','#eeeae4'],['Preto','#171217'],['Rosa','#c97d91']]},
    {id:'sapatilhas',label:'Sapatilhas',prefix:'Sapatilha',base:119.90,names:['Laço','Bella','Clássica','Paris','Doce','Nobre','Soft','Chérie','Vitta','Delicata'],colors:[['Nude','#c99b86'],['Preto','#171217'],['Vinho','#6d243f']]},
    {id:'scarpins',label:'Scarpins',prefix:'Scarpin',base:199.90,names:['Glow','Power','Classic','Ícone','Elegance','Verniz','Noir','Glam','Sublime','Majestic'],colors:[['Preto','#171217'],['Vinho','#6d243f'],['Nude','#c99b86']]},
    {id:'bolsas',label:'Bolsas',prefix:'Bolsa',base:189.90,names:['Ícone','Aura','City','Belle','Amora','Essencial','Nobre','Vitta','Clássica','Chérie'],colors:[['Preto','#171217'],['Roxo','#713477'],['Caramelo','#9c5d35']],bag:true},
    {id:'couro',label:'Couro',prefix:'Mocassim',base:209.90,names:['Nobre','Classic','Terra','Urban','Siena','Prime','Essenza','Confort','Vitta','Heritage'],colors:[['Café','#54372e'],['Preto','#171217'],['Caramelo','#9c5d35']]}
  ];
  const badges=['Novidade','Favorito','Exclusivo','Essencial'];
  const products={};
  categories.forEach(category=>category.names.forEach((model,index)=>{
    const id=`${category.id}-${index+1}`;
    products[id]={
      id,name:`${category.prefix} ${model}`,badge:badges[index%badges.length],category:category.label,categoryId:category.id,
      price:category.base+(index%4)*10,oldPrice:category.base+70+(index%4)*10,
      description:`Modelo ${model} da coleção ${category.label}, com acabamento fashionista e conforto pensado para acompanhar diferentes momentos.`,
      image:`./assets/products/${id}.webp`,position:'center',size:'contain',colors:category.colors,sizes:category.bag?[]:[34,35,36,37,38,39]
    };
  }));
  window.DV_CATALOG={categories,products};
})();
