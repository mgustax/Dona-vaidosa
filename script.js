const PRODUCTS={
  'scarpin-glow':{name:'Scarpin Glow',badge:'Lançamento',category:'Calçado',price:229.90,description:'Scarpin de bico fino com acabamento acetinado e salto alto. Um modelo marcante para produções especiais.',image:'./assets/editorial-dona-vaidosa.png',position:'25% 95%',size:'auto 115%',colors:[['Pink','#d40b87'],['Preto','#171217'],['Nude','#c99b86']],sizes:[34,35,36,37,38,39]},
  'sandalia-essenza':{name:'Sandália Essenza',badge:'Favorito',category:'Calçado',price:219.90,description:'Sandália preta de salto alto com tiras elegantes e fechamento no tornozelo. Sofisticação para acompanhar a noite inteira.',image:'./assets/editorial-dona-vaidosa.png',position:'61% 23%',size:'auto 118%',colors:[['Preto','#171217'],['Vinho','#64223f'],['Caramelo','#a9683d']],sizes:[34,35,36,37,38,39]},
  'sandalia-lumiere':{name:'Sandália Lumière',badge:'Festa',category:'Calçado',price:199.90,description:'Sandália de tiras metalizadas e salto bloco, criada para iluminar looks de festa sem abrir mão do conforto.',image:'./assets/editorial-dona-vaidosa.png',position:'92% 84%',size:'auto 122%',colors:[['Prata','#bbbcc2'],['Dourado','#c7a14b'],['Champagne','#d6bfa2']],sizes:[34,35,36,37,38,39]},
  'bolsa-icone':{name:'Bolsa Ícone',badge:'Versátil',category:'Bolsa',price:189.90,description:'Bolsa estruturada com alça de mão, ferragens metalizadas e espaço ideal para os itens essenciais do dia.',image:'./assets/editorial-dona-vaidosa.png',position:'91% 16%',size:'auto 126%',colors:[['Preto','#171217'],['Roxo','#713477'],['Laranja','#d95c21']],sizes:[]}
};

const currency=value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const readStorage=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let favorites=readStorage('dona-vaidosa-favorites',[]).filter(id=>PRODUCTS[id]);
let cart=readStorage('dona-vaidosa-cart',[]).filter(item=>PRODUCTS[item.id]);

const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}));

const filters=document.querySelectorAll('.filter');
const cards=[...document.querySelectorAll('.product-card')];
filters.forEach(button=>button.addEventListener('click',()=>{
  filters.forEach(item=>item.classList.remove('active'));
  button.classList.add('active');
  cards.forEach(card=>card.classList.toggle('hidden',button.dataset.filter!=='todos'&&card.dataset.category!==button.dataset.filter));
}));

const favoritesDrawer=document.querySelector('#favorites-drawer');
const cartDrawer=document.querySelector('#cart-drawer');
const shopOverlay=document.querySelector('#shop-overlay');
const favoritesList=document.querySelector('#favorites-list');
const cartList=document.querySelector('#cart-list');
const favoritesCount=document.querySelector('#favorites-count');
const cartCount=document.querySelector('#cart-count');
const cartTotal=document.querySelector('#cart-total');
const checkoutButton=document.querySelector('#cart-checkout');

const closeDrawers=()=>{
  document.querySelectorAll('.shop-drawer').forEach(drawer=>{drawer.classList.remove('is-open');drawer.setAttribute('aria-hidden','true');});
  shopOverlay.hidden=true;
  document.body.classList.remove('shop-locked');
};
const openDrawer=drawer=>{
  document.querySelectorAll('.shop-drawer').forEach(item=>{item.classList.toggle('is-open',item===drawer);item.setAttribute('aria-hidden',String(item!==drawer));});
  shopOverlay.hidden=false;
  document.body.classList.add('shop-locked');
  drawer.querySelector('.drawer-close').focus();
};
document.querySelector('#open-favorites').addEventListener('click',()=>openDrawer(favoritesDrawer));
document.querySelector('#open-cart').addEventListener('click',()=>openDrawer(cartDrawer));
document.querySelectorAll('.drawer-close').forEach(button=>button.addEventListener('click',closeDrawers));
shopOverlay.addEventListener('click',closeDrawers);

const itemImageStyle=product=>`background-image:url('${product.image}');background-position:${product.position};background-size:${product.size}`;
const renderFavorites=()=>{
  favoritesCount.textContent=String(favorites.length);
  if(!favorites.length){favoritesList.innerHTML='<div class="drawer-empty"><div><span>♡</span><strong>Nenhum favorito ainda</strong><p>Toque no coração de um produto para guardá-lo aqui.</p></div></div>';return;}
  favoritesList.innerHTML=favorites.map(id=>{const product=PRODUCTS[id];return `<article class="drawer-item"><div class="drawer-item-image" style="${itemImageStyle(product)}" role="img" aria-label="${product.name}"></div><div class="drawer-item-info"><small>${product.badge}</small><strong>${product.name}</strong><b>${currency(product.price)}</b><br><button class="drawer-view" type="button" data-action="view" data-id="${id}">Ver detalhes</button></div><div class="drawer-item-actions"><button type="button" data-action="remove-favorite" data-id="${id}" aria-label="Remover ${product.name} dos favoritos">×</button></div></article>`;}).join('');
};
const renderCart=()=>{
  const quantity=cart.reduce((total,item)=>total+item.quantity,0);
  const total=cart.reduce((sum,item)=>sum+PRODUCTS[item.id].price*item.quantity,0);
  cartCount.textContent=String(quantity);cartTotal.textContent=currency(total);checkoutButton.disabled=!cart.length;
  if(!cart.length){cartList.innerHTML='<div class="drawer-empty"><div><span>◇</span><strong>Seu carrinho está vazio</strong><p>Escolha um produto e adicione sua combinação favorita.</p></div></div>';return;}
  cartList.innerHTML=cart.map(item=>{const product=PRODUCTS[item.id];const choices=[item.color,item.size?`Tam. ${item.size}`:''].filter(Boolean).join(' · ');return `<article class="drawer-item"><div class="drawer-item-image" style="${itemImageStyle(product)}" role="img" aria-label="${product.name}"></div><div class="drawer-item-info"><small>${product.category}</small><strong>${product.name}</strong><p>${choices}</p><b>${currency(product.price*item.quantity)}</b><div class="quantity-control"><button type="button" data-action="decrease" data-key="${item.key}" aria-label="Diminuir quantidade">−</button><span>${item.quantity}</span><button type="button" data-action="increase" data-key="${item.key}" aria-label="Aumentar quantidade">+</button></div></div><div class="drawer-item-actions"><button type="button" data-action="remove-cart" data-key="${item.key}" aria-label="Remover ${product.name} do carrinho">×</button></div></article>`;}).join('');
};

let currentProductId='';
const updateFavoriteButtons=()=>{
  cards.forEach(card=>{const active=favorites.includes(card.dataset.productId);const button=card.querySelector('.favorite');button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));button.innerHTML=active?'&#9829;':'&#9825;';});
  if(currentProductId)updateModalFavorite();
};
const saveShop=()=>{
  localStorage.setItem('dona-vaidosa-favorites',JSON.stringify(favorites));localStorage.setItem('dona-vaidosa-cart',JSON.stringify(cart));renderFavorites();renderCart();updateFavoriteButtons();
};
const toggleFavorite=id=>{favorites=favorites.includes(id)?favorites.filter(item=>item!==id):[...favorites,id];saveShop();};

favoritesList.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]');if(!button)return;
  if(button.dataset.action==='remove-favorite')toggleFavorite(button.dataset.id);
  if(button.dataset.action==='view'){closeDrawers();openProduct(button.dataset.id);}
});
cartList.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]');if(!button)return;
  const item=cart.find(entry=>entry.key===button.dataset.key);if(!item)return;
  if(button.dataset.action==='increase')item.quantity+=1;
  if(button.dataset.action==='decrease')item.quantity-=1;
  if(button.dataset.action==='remove-cart'||item.quantity<=0)cart=cart.filter(entry=>entry.key!==item.key);
  saveShop();
});
checkoutButton.addEventListener('click',()=>{
  if(!cart.length)return;
  const items=cart.map(item=>{const product=PRODUCTS[item.id];const options=[item.color,item.size?`tamanho ${item.size}`:''].filter(Boolean).join(', ');return `${item.quantity}x ${product.name} (${options})`;}).join('\n');
  const total=cart.reduce((sum,item)=>sum+PRODUCTS[item.id].price*item.quantity,0);
  const message=encodeURIComponent(`Oi! Quero confirmar estes itens da minha sacola:\n${items}\nTotal demonstrativo: ${currency(total)}`);
  window.open(`https://wa.me/55081984746977?text=${message}`,'_blank','noopener');
});

const productDialog=document.querySelector('#product-dialog');
const modalImage=document.querySelector('#modal-product-image');
const modalBadge=document.querySelector('#modal-product-badge');
const modalName=document.querySelector('#modal-product-name');
const modalDescription=document.querySelector('#modal-product-description');
const modalPrice=document.querySelector('#modal-product-price');
const productOptions=document.querySelector('#product-options');
const modalFavorite=document.querySelector('#modal-favorite');
const modalAddCart=document.querySelector('#modal-add-cart');
let selectedColor='';
let selectedSize='';
const updateModalFavorite=()=>{
  const active=favorites.includes(currentProductId);modalFavorite.classList.toggle('is-active',active);modalFavorite.setAttribute('aria-pressed',String(active));modalFavorite.innerHTML=`<span aria-hidden="true">${active?'&#9829;':'&#9825;'}</span> ${active?'Favoritado':'Favoritar'}`;
};
const renderProductOptions=product=>{
  const colors=`<div class="option-group"><span>Cor: <b>${selectedColor}</b></span><div class="option-list">${product.colors.map(([name,color])=>`<button class="option-button color-option${name===selectedColor?' is-selected':''}" type="button" data-option="color" data-value="${name}" style="--option-color:${color}" aria-label="Cor ${name}" title="${name}"></button>`).join('')}</div></div>`;
  const sizes=product.sizes.length?`<div class="option-group"><span>Escolha o tamanho</span><div class="option-list">${product.sizes.map(size=>`<button class="option-button${String(size)===String(selectedSize)?' is-selected':''}" type="button" data-option="size" data-value="${size}">${size}</button>`).join('')}</div></div>`:'';
  productOptions.innerHTML=colors+sizes;
};
function openProduct(id){
  const product=PRODUCTS[id];if(!product)return;
  currentProductId=id;selectedColor=product.colors[0][0];selectedSize=product.sizes[0]||'';
  modalImage.style.backgroundImage=`url('${product.image}')`;modalImage.style.backgroundPosition=product.position;modalImage.style.backgroundSize=product.size;modalImage.setAttribute('aria-label',product.name);
  modalBadge.textContent=`${product.badge} · ${product.category}`;modalName.textContent=product.name;modalDescription.textContent=product.description;modalPrice.textContent=currency(product.price);
  renderProductOptions(product);updateModalFavorite();productDialog.showModal();
}
productOptions.addEventListener('click',event=>{const button=event.target.closest('.option-button');if(!button)return;if(button.dataset.option==='color')selectedColor=button.dataset.value;if(button.dataset.option==='size')selectedSize=button.dataset.value;renderProductOptions(PRODUCTS[currentProductId]);});
modalFavorite.addEventListener('click',()=>toggleFavorite(currentProductId));
modalAddCart.addEventListener('click',()=>{
  const key=[currentProductId,selectedColor,selectedSize||'unico'].join('|');const existing=cart.find(item=>item.key===key);if(existing)existing.quantity+=1;else cart.push({key,id:currentProductId,color:selectedColor,size:selectedSize,quantity:1});
  saveShop();productDialog.close();showToast(`${PRODUCTS[currentProductId].name} foi adicionado ao carrinho`,'Ver carrinho',()=>openDrawer(cartDrawer));
});
document.querySelector('.dialog-close').addEventListener('click',()=>productDialog.close());
productDialog.addEventListener('click',event=>{if(event.target===productDialog)productDialog.close();});

cards.forEach(card=>{
  const id=card.dataset.productId;
  card.addEventListener('click',event=>{if(!event.target.closest('button'))openProduct(id);});
  card.querySelector('.product-image').addEventListener('click',event=>{event.stopPropagation();openProduct(id);});
  card.querySelector('.favorite').addEventListener('click',event=>{event.stopPropagation();toggleFavorite(id);});
  card.querySelector('.add').addEventListener('click',event=>{event.stopPropagation();openProduct(id);});
});

const toast=document.querySelector('.selection-toast');
const toastText=toast.querySelector('span');
const toastButton=toast.querySelector('button');
let toastAction=()=>openDrawer(cartDrawer);
const showToast=(message,buttonText,action)=>{toastText.textContent=message;toastButton.textContent=buttonText;toastAction=action;toast.classList.add('visible');window.clearTimeout(window.toastTimer);window.toastTimer=window.setTimeout(()=>toast.classList.remove('visible'),5000);};
toastButton.addEventListener('click',()=>{toast.classList.remove('visible');toastAction();});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeDrawers();});
saveShop();

const carousel=document.querySelector('.hero-carousel');
if(carousel){
  const slides=[...carousel.querySelectorAll('.hero-slide')];const dots=[...carousel.querySelectorAll('.carousel-dot')];const previous=carousel.querySelector('.carousel-prev');const next=carousel.querySelector('.carousel-next');const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let current=0;let autoplay;let touchStart=0;
  const showSlide=index=>{current=(index+slides.length)%slides.length;slides.forEach((slide,position)=>{const active=position===current;slide.classList.toggle('is-active',active);slide.setAttribute('aria-hidden',String(!active));});dots.forEach((dot,position)=>{const active=position===current;dot.classList.toggle('is-active',active);dot.setAttribute('aria-selected',String(active));});};
  const stopAutoplay=()=>window.clearInterval(autoplay);
  const startAutoplay=()=>{stopAutoplay();if(!reduceMotion)autoplay=window.setInterval(()=>showSlide(current+1),5500);};
  previous.addEventListener('click',()=>{showSlide(current-1);startAutoplay();});next.addEventListener('click',()=>{showSlide(current+1);startAutoplay();});dots.forEach((dot,index)=>dot.addEventListener('click',()=>{showSlide(index);startAutoplay();}));carousel.addEventListener('mouseenter',stopAutoplay);carousel.addEventListener('mouseleave',startAutoplay);carousel.addEventListener('focusin',stopAutoplay);carousel.addEventListener('focusout',startAutoplay);carousel.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')showSlide(current-1);if(event.key==='ArrowRight')showSlide(current+1);});carousel.addEventListener('touchstart',event=>{touchStart=event.changedTouches[0].clientX;},{passive:true});carousel.addEventListener('touchend',event=>{const distance=event.changedTouches[0].clientX-touchStart;if(Math.abs(distance)>50){showSlide(current+(distance<0?1:-1));startAutoplay();}},{passive:true});showSlide(0);startAutoplay();
}
