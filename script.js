const CATEGORY_DEFS=window.DV_CATALOG.categories;
const PRODUCTS=window.DV_CATALOG.products;
const FEATURED_IDS=window.DV_CATALOG.featuredIds;

const currency=value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const readStorage=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let favorites=readStorage('dona-vaidosa-favorites',[]).filter(id=>PRODUCTS[id]);
let cart=readStorage('dona-vaidosa-cart',[]).filter(item=>PRODUCTS[item.id]);

const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}));

const categoryRail=document.querySelector('#category-rail');
const productGrid=document.querySelector('#novidades');
const catalogCategory=document.querySelector('#catalog-category');
const catalogCount=document.querySelector('#catalog-count');
let cards=[];

const renderCategories=()=>{
  categoryRail.innerHTML=CATEGORY_DEFS.map(category=>{
    const product=PRODUCTS[`${category.id}-1`];
    return `<button class="category-tab" type="button" role="tab" aria-selected="false" data-category="${category.id}"><span class="category-thumb" style="${itemImageStyle(product)}"></span><span>${category.label}</span></button>`;
  }).join('');
  categoryRail.querySelectorAll('.category-tab').forEach(button=>button.addEventListener('click',()=>{
    window.location.href=`./categoria.html?categoria=${encodeURIComponent(button.dataset.category)}`;
  }));
};

const productCard=([id,product],index)=>`<article class="product-card" data-category="${product.categoryId}" data-product-id="${id}" style="animation-delay:${index*35}ms"><button class="favorite" type="button" aria-label="Favoritar ${product.name}" aria-pressed="false">&#9825;</button><button class="product-image" type="button" aria-label="Ver detalhes de ${product.name}"><img src="${product.image}" alt="${product.name}" loading="lazy"></button><div class="product-info"><div><span>${product.badge}</span><h3>${product.name}</h3><p>${currency(product.price)}</p></div><button class="add" type="button" aria-label="Ver opções de ${product.name}">+</button></div></article>`;

const finishCatalogRender=()=>{
  cards=[...productGrid.querySelectorAll('.product-card')];
  bindProductCards();
  updateFavoriteButtons();
};

const renderFeatured=()=>{
  categoryRail.querySelectorAll('.category-tab').forEach(button=>{button.classList.remove('is-active');button.setAttribute('aria-selected','false');});
  catalogCategory.textContent='Novidades';
  catalogCount.textContent='seleção da semana';
  productGrid.classList.add('is-featured');
  productGrid.innerHTML=FEATURED_IDS.map(id=>[id,PRODUCTS[id]]).map(productCard).join('');
  finishCatalogRender();
};

const renderCatalog=categoryId=>{
  const category=CATEGORY_DEFS.find(item=>item.id===categoryId);
  const products=Object.entries(PRODUCTS).filter(([,product])=>product.categoryId===categoryId);
  categoryRail.querySelectorAll('.category-tab').forEach(button=>{
    const active=button.dataset.category===categoryId;
    button.classList.toggle('is-active',active);
    button.setAttribute('aria-selected',String(active));
  });
  catalogCategory.textContent=category.label;
  catalogCount.textContent=`${products.length} peças`;
  productGrid.classList.remove('is-featured');
  productGrid.innerHTML=products.map(productCard).join('');
  finishCatalogRender();
};

document.querySelector('.category-prev').addEventListener('click',()=>categoryRail.scrollBy({left:-420,behavior:'smooth'}));
document.querySelector('.category-next').addEventListener('click',()=>categoryRail.scrollBy({left:420,behavior:'smooth'}));

const favoritesDrawer=document.querySelector('#favorites-drawer');
const cartDrawer=document.querySelector('#cart-drawer');
const shopOverlay=document.querySelector('#shop-overlay');
const favoritesList=document.querySelector('#favorites-list');
const cartList=document.querySelector('#cart-list');
const favoritesCount=document.querySelector('#favorites-count');
const cartCount=document.querySelector('#cart-count');
const cartTotal=document.querySelector('#cart-total');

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
  cartCount.textContent=String(quantity);cartTotal.textContent=currency(total);
  if(!cart.length){cartList.innerHTML='<div class="drawer-empty"><div><span>◇</span><strong>Seu carrinho está vazio</strong><p>Escolha um produto e adicione sua combinação favorita.</p></div></div>';return;}
  cartList.innerHTML=cart.map(item=>{const product=PRODUCTS[item.id];const choices=[item.color,item.size?`Tam. ${item.size}`:''].filter(Boolean).join(' · ');return `<article class="drawer-item"><div class="drawer-item-image" style="${itemImageStyle(product)}" role="img" aria-label="${product.name}"></div><div class="drawer-item-info"><small>${product.category}</small><strong>${product.name}</strong><p>${choices}</p><b>${currency(product.price*item.quantity)}</b><div class="quantity-control"><button type="button" data-action="decrease" data-key="${item.key}" aria-label="Diminuir quantidade">−</button><span>${item.quantity}</span><button type="button" data-action="increase" data-key="${item.key}" aria-label="Aumentar quantidade">+</button></div></div><div class="drawer-item-actions"><button type="button" data-action="remove-cart" data-key="${item.key}" aria-label="Remover ${product.name} do carrinho">×</button></div></article>`;}).join('');
};

const updateFavoriteButtons=()=>{
  cards.forEach(card=>{const active=favorites.includes(card.dataset.productId);const button=card.querySelector('.favorite');button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));button.innerHTML=active?'&#9829;':'&#9825;';});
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
function openProduct(id){
  if(!PRODUCTS[id])return;
  window.location.href=`./produto.html?id=${encodeURIComponent(id)}`;
}

function bindProductCards(){
  cards.forEach(card=>{
    const id=card.dataset.productId;
    card.addEventListener('click',event=>{if(!event.target.closest('button'))openProduct(id);});
    card.querySelector('.product-image').addEventListener('click',event=>{event.stopPropagation();openProduct(id);});
    card.querySelector('.favorite').addEventListener('click',event=>{event.stopPropagation();toggleFavorite(id);});
    card.querySelector('.add').addEventListener('click',event=>{event.stopPropagation();openProduct(id);});
  });
}

const toast=document.querySelector('.selection-toast');
const toastText=toast.querySelector('span');
const toastButton=toast.querySelector('button');
let toastAction=()=>openDrawer(cartDrawer);
const showToast=(message,buttonText,action)=>{toastText.textContent=message;toastButton.textContent=buttonText;toastAction=action;toast.classList.add('visible');window.clearTimeout(window.toastTimer);window.toastTimer=window.setTimeout(()=>toast.classList.remove('visible'),5000);};
toastButton.addEventListener('click',()=>{toast.classList.remove('visible');toastAction();});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeDrawers();});
renderCategories();
renderFeatured();
saveShop();

const carousel=document.querySelector('.hero-carousel');
if(carousel){
  const slides=[...carousel.querySelectorAll('.hero-slide')];const dots=[...carousel.querySelectorAll('.carousel-dot')];const previous=carousel.querySelector('.carousel-prev');const next=carousel.querySelector('.carousel-next');const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let current=0;let autoplay;let touchStart=0;
  const showSlide=index=>{current=(index+slides.length)%slides.length;slides.forEach((slide,position)=>{const active=position===current;slide.classList.toggle('is-active',active);slide.setAttribute('aria-hidden',String(!active));});dots.forEach((dot,position)=>{const active=position===current;dot.classList.toggle('is-active',active);dot.setAttribute('aria-selected',String(active));});};
  const stopAutoplay=()=>window.clearInterval(autoplay);
  const startAutoplay=()=>{stopAutoplay();if(!reduceMotion)autoplay=window.setInterval(()=>showSlide(current+1),5500);};
  previous.addEventListener('click',()=>{showSlide(current-1);startAutoplay();});next.addEventListener('click',()=>{showSlide(current+1);startAutoplay();});dots.forEach((dot,index)=>dot.addEventListener('click',()=>{showSlide(index);startAutoplay();}));carousel.addEventListener('mouseenter',stopAutoplay);carousel.addEventListener('mouseleave',startAutoplay);carousel.addEventListener('focusin',stopAutoplay);carousel.addEventListener('focusout',startAutoplay);carousel.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')showSlide(current-1);if(event.key==='ArrowRight')showSlide(current+1);});carousel.addEventListener('touchstart',event=>{touchStart=event.changedTouches[0].clientX;},{passive:true});carousel.addEventListener('touchend',event=>{const distance=event.changedTouches[0].clientX-touchStart;if(Math.abs(distance)>50){showSlide(current+(distance<0?1:-1));startAutoplay();}},{passive:true});showSlide(0);startAutoplay();
}

const consultantDialog=document.querySelector('#consultant-dialog');
const consultantTrigger=document.querySelector('#open-consultants');
if(consultantDialog&&consultantTrigger){
  const groups=document.querySelector('#consultant-groups');
  const contacts=window.DV_CONFIG?.consultants||[];
  const stores=[...new Set(contacts.map(contact=>contact.store))];
  groups.innerHTML=stores.map(store=>`<section class="consultant-group" aria-labelledby="${store.replace(/\s+/g,'-').toLowerCase()}"><h3 id="${store.replace(/\s+/g,'-').toLowerCase()}">${store}</h3>${contacts.filter(contact=>contact.store===store).map(contact=>`<a href="${contact.whatsapp}" target="_blank" rel="noopener"><span>${contact.name}</span><small>Conversar no WhatsApp</small></a>`).join('')}</section>`).join('');
  consultantTrigger.addEventListener('click',()=>consultantDialog.showModal());
  document.querySelector('#close-consultants').addEventListener('click',()=>consultantDialog.close());
  consultantDialog.addEventListener('click',event=>{if(event.target===consultantDialog)consultantDialog.close();});
  consultantDialog.addEventListener('close',()=>consultantTrigger.focus());
}

