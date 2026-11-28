const { products } = window.DV_CATALOG;
const store = window.DV_COMMERCE;
const id = new URLSearchParams(location.search).get('id');
const product = products[id] || Object.values(products)[0];
let color = product.colors[0][0];
let size = '';
const imageSource = (value) => typeof value === 'string' ? value : value?.src || value?.url || '';
const productImage = () => imageSource(product.colorImages?.[color]) || imageSource(product.colors.find(([name])=>name===color)?.[2]) || imageSource(product.primaryImage) || imageSource(product.image) || imageSource(product.images?.[0]);

document.title=`${product.name} — Dona Vaidosa`;
document.querySelector('#breadcrumb-name').textContent=product.name;
document.querySelector('#product-badge').textContent=product.badge;
document.querySelector('#product-category').textContent=product.category;
document.querySelector('#product-name').textContent=product.name;
document.querySelector('#product-code').textContent=product.code;
document.querySelector('#product-old-price').textContent=store.money(product.oldPrice);
document.querySelector('#product-price').textContent=store.money(product.price);
document.querySelector('#product-installments').textContent=`ou 6x de ${store.money(product.price/6)} sem juros`;
document.querySelector('#product-description').textContent=product.description;

function renderImage(){const image=document.querySelector('#product-image');image.src=productImage();image.alt=color?`${product.name}, cor ${color}`:product.name}
function renderColors(){document.querySelector('#selected-color').textContent=color;document.querySelector('#color-picker').innerHTML=product.colors.map(([name,value])=>`<button class="${name===color?'is-selected':''}" type="button" data-color="${name}" aria-pressed="${name===color}"><i style="--color:${value}"></i><span>${name}</span></button>`).join('')}
function renderSizes(){const section=document.querySelector('#size-variation');section.hidden=!product.sizes.length;document.querySelector('#size-picker').innerHTML=product.sizes.map((value)=>{const available=store.stockFor(product,value)>0;return `<button class="${String(value)===size?'is-selected':''}" type="button" data-size="${value}" aria-pressed="${String(value)===size}" ${available?'':`disabled aria-label="Tamanho ${value} indisponível"`}><span>${value}</span>${available?'':'<small>Indisponível</small>'}</button>`}).join('')}
document.querySelector('#color-picker').addEventListener('click',(event)=>{const button=event.target.closest('[data-color]');if(!button)return;color=button.dataset.color;renderColors();renderImage()});
document.querySelector('#size-picker').addEventListener('click',(event)=>{const button=event.target.closest('[data-size]:not(:disabled)');if(!button)return;size=button.dataset.size;document.querySelector('#size-error').hidden=true;renderSizes()});
function validate(){if(product.sizes.length&&!size){document.querySelector('#size-error').hidden=false;document.querySelector('#size-picker button:not(:disabled)')?.focus();return false}return true}
function add(){if(!validate())return false;try{store.addToCart({id:product.id,color,size,quantity:1});showToast('Produto adicionado ao carrinho.');return true}catch(error){showToast(error.message,true);return false}}
function showToast(message,error=false){const toast=document.querySelector('#product-toast');toast.textContent=message;toast.classList.toggle('is-error',error);toast.classList.add('is-visible');clearTimeout(window.productToast);window.productToast=setTimeout(()=>toast.classList.remove('is-visible'),3000)}
document.querySelector('#add-cart').addEventListener('click',add);document.querySelector('#buy-now').addEventListener('click',()=>{if(add())location.href='./carrinho.html'});
function card(item){return `<article class="store-product-card"><a class="store-product-image" href="./produto.html?id=${item.id}"><img src="${item.image}" alt="${item.name}" loading="lazy"><span>${item.badge}</span></a><div class="store-product-info"><small>${item.category} · ${item.code}</small><h3><a href="./produto.html?id=${item.id}">${item.name}</a></h3><div class="card-price"><strong>${store.money(item.price)}</strong><span>ou 6x de ${store.money(item.price/6)}</span></div></div></article>`}
document.querySelector('#related-products').innerHTML=Object.values(products).filter((item)=>item.categoryId===product.categoryId&&item.id!==product.id).slice(0,4).map(card).join('');
renderImage();renderColors();renderSizes();
