const {products:PRODUCTS}=window.DV_CATALOG;
const params=new URLSearchParams(window.location.search);
const requestedId=params.get('id');
const productId=PRODUCTS[requestedId]?requestedId:Object.keys(PRODUCTS)[0];
const product=PRODUCTS[productId];
const currency=value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const readStorage=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let favorites=readStorage('dona-vaidosa-favorites',[]).filter(id=>PRODUCTS[id]);
let cart=readStorage('dona-vaidosa-cart',[]).filter(item=>PRODUCTS[item.id]);
let selectedColor=product.colors[0][0];
let selectedSize=product.sizes[0]||'';

const mainImage=document.querySelector('#gallery-main-image');
const favoriteButton=document.querySelector('#detail-favorite');
const toast=document.querySelector('#detail-toast');

const imageSource=value=>typeof value==='string'?value:value?.src||value?.url||'';
const primaryProductImage=(item,colorName)=>{
  const mapped=imageSource(item.colorImages?.[colorName]);
  if(mapped)return mapped;
  const color=item.colors.find(([name])=>name===colorName);
  const colorImage=imageSource(color?.[2]);
  if(colorImage)return colorImage;
  return imageSource(item.primaryImage)||imageSource(item.image)||imageSource(item.images?.[0]);
};
const updateMainImage=()=>{
  const source=primaryProductImage(product,selectedColor);
  mainImage.src=source;
  mainImage.alt=`${product.name}, cor ${selectedColor}`;
};

document.title=`${product.name} — Dona Vaidosa`;
document.querySelector('#breadcrumb-name').textContent=product.name;
document.querySelector('#detail-category').textContent=`${product.badge} · ${product.category}`;
document.querySelector('#detail-name').textContent=product.name;
document.querySelector('#detail-code').textContent=`Cód. DV-${productId.toUpperCase()}`;
document.querySelector('#detail-old-price').textContent=currency(product.oldPrice);
document.querySelector('#detail-price').textContent=currency(product.price);
document.querySelector('#detail-installments').textContent=`ou 6x de ${currency(product.price/6)} sem juros`;
document.querySelector('#detail-description').textContent=product.description;
document.querySelector('#gallery-badge').textContent=product.badge;
updateMainImage();

const renderColors=()=>{
  document.querySelector('#detail-color-name').textContent=selectedColor;
  document.querySelector('#detail-colors').innerHTML=product.colors.map(([name,color])=>`<button class="detail-color${name===selectedColor?' is-selected':''}" type="button" data-color="${name}" style="--swatch:${color}" aria-label="Cor ${name}" title="${name}"></button>`).join('');
};
const renderSizes=()=>{
  const group=document.querySelector('#detail-size-group');
  group.hidden=!product.sizes.length;
  document.querySelector('#detail-sizes').innerHTML=product.sizes.map(size=>`<button class="detail-size${String(size)===String(selectedSize)?' is-selected':''}" type="button" data-size="${size}">${size}</button>`).join('');
};
document.querySelector('#detail-colors').addEventListener('click',event=>{const button=event.target.closest('[data-color]');if(!button)return;selectedColor=button.dataset.color;renderColors();updateMainImage();});
document.querySelector('#detail-sizes').addEventListener('click',event=>{const button=event.target.closest('[data-size]');if(!button)return;selectedSize=button.dataset.size;renderSizes();});

const updateFavorite=()=>{
  const active=favorites.includes(productId);
  favoriteButton.classList.toggle('is-active',active);
  favoriteButton.setAttribute('aria-pressed',String(active));
  favoriteButton.innerHTML=`<span aria-hidden="true">${active?'♥':'♡'}</span> ${active?'Favoritado':'Favoritar'}`;
};
favoriteButton.addEventListener('click',()=>{
  favorites=favorites.includes(productId)?favorites.filter(id=>id!==productId):[...favorites,productId];
  localStorage.setItem('dona-vaidosa-favorites',JSON.stringify(favorites));
  updateFavorite();
});

const updateCartCount=()=>{document.querySelector('#detail-cart-count').textContent=String(cart.reduce((sum,item)=>sum+item.quantity,0));};
const showToast=message=>{
  toast.textContent=message;
  toast.classList.add('is-visible');
  window.clearTimeout(window.detailToastTimer);
  window.detailToastTimer=window.setTimeout(()=>toast.classList.remove('is-visible'),3500);
};
document.querySelector('#detail-add-cart').addEventListener('click',()=>{
  const key=[productId,selectedColor,selectedSize||'unico'].join('|');
  const existing=cart.find(item=>item.key===key);
  if(existing)existing.quantity+=1;
  else cart.push({key,id:productId,color:selectedColor,size:selectedSize,quantity:1});
  localStorage.setItem('dona-vaidosa-cart',JSON.stringify(cart));
  updateCartCount();
  showToast(`${product.name} foi adicionado ao carrinho`);
});

const related=Object.values(PRODUCTS).filter(item=>item.categoryId===product.categoryId&&item.id!==productId).slice(0,4);
document.querySelector('#related-grid').innerHTML=related.map(item=>`<a class="related-card" href="./produto.html?id=${encodeURIComponent(item.id)}"><img src="${item.image}" alt="${item.name}" loading="lazy"><span>${item.badge}</span><strong>${item.name}</strong><small>${currency(item.price)}</small></a>`).join('');

renderColors();
renderSizes();
updateFavorite();
updateCartCount();
