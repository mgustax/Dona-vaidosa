(function(root){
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
  categories.forEach(category=>category.names.slice(0,5).forEach((model,index)=>{
    const id=`${category.id}-${index+1}`;
    products[id]={
      id,name:`${category.prefix} ${model}`,badge:badges[index%badges.length],category:category.label,categoryId:category.id,
      price:category.base+(index%4)*10,oldPrice:category.base+70+(index%4)*10,
      description:`Modelo ${model} da coleção ${category.label}, com acabamento fashionista e conforto pensado para acompanhar diferentes momentos.`,
      image:`./assets/products/${id}.webp`,position:'center',size:'cover',colors:category.colors,sizes:category.bag?[]:[34,35,36,37,38,39]
    };
  }));
  const featured=[
    {id:'novidade-1',name:'Scarpin Flora',badge:'Novidade',price:189.90,oldPrice:249.90,image:'./assets/stock/shoes-mettri.jpg',colors:[['Azul floral','#225b7a'],['Rosa','#c97d91']]},
    {id:'novidade-2',name:'Sandália Lumière',badge:'Lançamento',price:179.90,oldPrice:229.90,image:'./assets/stock/shoes-moy.jpg',colors:[['Nude','#c99b86'],['Off White','#e8e0d5']]},
    {id:'novidade-3',name:'Scarpin Essenza',badge:'Mais desejado',price:199.90,oldPrice:259.90,image:'./assets/stock/shoes-pottiger.jpg',colors:[['Champagne','#d9bea0'],['Preto','#171217']]},
    {id:'novidade-4',name:'Scarpin Noir',badge:'Novo',price:189.90,oldPrice:239.90,image:'./assets/stock/shoes-tanglao.jpg',colors:[['Preto','#171217'],['Nude','#c99b86']]},
    {id:'novidade-5',name:'Tênis Light',badge:'Conforto',price:169.90,oldPrice:219.90,image:'./assets/stock/shoes-azouagh.jpg',colors:[['Branco','#eeeae4'],['Rosa','#c97d91']]},
    {id:'novidade-6',name:'Oxford Nobre',badge:'Essencial',price:209.90,oldPrice:269.90,image:'./assets/stock/shoes-gorn.jpg',colors:[['Nude','#c99b86'],['Preto','#171217']]},
    {id:'novidade-7',name:'Bolsa Trama',badge:'Novidade',price:219.90,oldPrice:289.90,image:'./assets/stock/bag-kredenets.jpg',colors:[['Caramelo','#9c5d35'],['Preto','#171217']],bag:true},
    {id:'novidade-8',name:'Bolsa City',badge:'Favorito',price:199.90,oldPrice:259.90,image:'./assets/stock/bag-grootes.jpg',colors:[['Preto','#171217'],['Off White','#e8e0d5']],bag:true}
  ];
  featured.forEach(item=>{
    products[item.id]={...item,category:'Novidades',categoryId:'novidades',description:`${item.name} faz parte da curadoria de novidades Dona Vaidosa, com design versátil para elevar produções do dia a dia.`,position:'center',size:'cover',sizes:item.bag?[]:[34,35,36,37,38,39]};
  });
  Object.values(products).forEach((product,index)=>{
    product.code=`DV-${product.id.toUpperCase()}`;
    product.stock=Object.fromEntries(product.sizes.map((size,sizeIndex)=>[size,(index+sizeIndex)%7===0?0:2+((index+sizeIndex)%5)]));
  });
  const catalog={categories,products,featuredIds:featured.map(item=>item.id)};
  root.DV_CATALOG=catalog;
  if(typeof module!=='undefined'&&module.exports)module.exports=catalog;
})(typeof window!=='undefined'?window:globalThis);
