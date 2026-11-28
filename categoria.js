const { categories, products } = window.DV_CATALOG;
const store = window.DV_COMMERCE;
const params = new URLSearchParams(location.search);
const allCategory = { id: 'todos', label: 'Todos os modelos' };
const category = params.get('categoria') === 'todos' ? allCategory : categories.find((item) => item.id === params.get('categoria')) || allCategory;
const source = Object.values(products).filter((product) => category.id === 'todos' || product.categoryId === category.id);
const selectedSizes = new Set();
const selectedColors = new Set();
const sizeParam = Number(params.get('tamanho'));
if (Number.isFinite(sizeParam) && sizeParam) selectedSizes.add(sizeParam);

document.title = `${category.label} — Dona Vaidosa`;
document.querySelector('#category-title').textContent = category.label;
document.querySelector('#breadcrumb-category').textContent = category.label;
document.querySelector('#category-total').textContent = `${source.length} modelos`;
document.querySelector('#category-description').textContent = category.id === 'todos' ? 'Explore todo o catálogo por tamanho, cor e faixa de preço.' : `Conheça a seleção de ${category.label.toLowerCase()} da Dona Vaidosa.`;
document.querySelector('#category-switcher').innerHTML = [allCategory, ...categories].map((item) => `<a class="${item.id===category.id?'is-active':''}" href="./categoria.html?categoria=${item.id}">${item.id==='todos'?'Todos':item.label}</a>`).join('');

const sizes = [...new Set(source.flatMap((product) => product.sizes))].sort((a,b)=>a-b);
const colors = [...new Map(source.flatMap((product) => product.colors).map((color) => [color[0],color])).values()];
document.querySelector('#size-filter').hidden = !sizes.length;
document.querySelector('#size-options').innerHTML = sizes.map((size)=>`<button type="button" data-size="${size}" aria-pressed="false">${size}</button>`).join('');
document.querySelector('#color-options').innerHTML = colors.map(([name,color])=>`<button type="button" data-color="${name}" aria-pressed="false"><i style="--color:${color}"></i>${name}</button>`).join('');
const range = document.querySelector('#price-range');
const maxPrice = Math.ceil(Math.max(...source.map((product)=>product.price))/10)*10;
range.max=maxPrice; range.value=maxPrice;
const sort = document.querySelector('#sort-products');
const sortMobile = document.querySelector('#sort-products-mobile');

function card(product){return `<article class="store-product-card"><a class="store-product-image" href="./produto.html?id=${product.id}"><img src="${product.image}" alt="${product.name}" loading="lazy"><span>${product.badge}</span></a><div class="store-product-info"><small>${product.category} · ${product.code}</small><h2><a href="./produto.html?id=${product.id}">${product.name}</a></h2><div class="product-colors">${product.colors.map(([name,color])=>`<i style="--color:${color}" title="${name}"></i>`).join('')}</div><div class="card-price"><del>${store.money(product.oldPrice)}</del><strong>${store.money(product.price)}</strong><span>ou 6x de ${store.money(product.price/6)}</span></div></div></article>`}

function activeTags(){
  const tags=[...[...selectedSizes].map((value)=>({type:'size',value,label:`Tamanho ${value}`})),...[...selectedColors].map((value)=>({type:'color',value,label:value}))];
  if(Number(range.value)<maxPrice)tags.push({type:'price',value:'',label:`Até ${store.money(range.value)}`});
  document.querySelector('#active-filters').innerHTML=tags.map((tag)=>`<button type="button" data-remove="${tag.type}" data-value="${tag.value}">${tag.label}<span>×</span></button>`).join('');
  const count=document.querySelector('#filter-count');count.textContent=tags.length;count.hidden=!tags.length;
}

function render(){
  document.querySelector('#price-output').textContent=`Até ${store.money(range.value)}`;
  let result=source.filter((product)=>(!selectedSizes.size||product.sizes.some((size)=>selectedSizes.has(Number(size))))&&(!selectedColors.size||product.colors.some(([name])=>selectedColors.has(name)))&&product.price<=Number(range.value));
  if(sort.value==='price-asc')result.sort((a,b)=>a.price-b.price);
  if(sort.value==='price-desc')result.sort((a,b)=>b.price-a.price);
  if(sort.value==='name')result.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  document.querySelector('#results-count').textContent=`${result.length} ${result.length===1?'produto':'produtos'}`;
  document.querySelector('#category-product-grid').innerHTML=result.map(card).join('');
  document.querySelector('#category-product-grid').hidden=!result.length;
  document.querySelector('#no-results').hidden=Boolean(result.length);
  document.querySelectorAll('[data-size]').forEach((button)=>{const active=selectedSizes.has(Number(button.dataset.size));button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',active)});
  document.querySelectorAll('[data-color]').forEach((button)=>{const active=selectedColors.has(button.dataset.color);button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',active)});
  activeTags();
}
function clear(){selectedSizes.clear();selectedColors.clear();range.value=maxPrice;sort.value='featured';sortMobile.value='featured';render()}
document.querySelector('#size-options').addEventListener('click',(event)=>{const button=event.target.closest('[data-size]');if(!button)return;const value=Number(button.dataset.size);selectedSizes.has(value)?selectedSizes.delete(value):selectedSizes.add(value);render()});
document.querySelector('#color-options').addEventListener('click',(event)=>{const button=event.target.closest('[data-color]');if(!button)return;const value=button.dataset.color;selectedColors.has(value)?selectedColors.delete(value):selectedColors.add(value);render()});
range.addEventListener('input',render);sort.addEventListener('change',()=>{sortMobile.value=sort.value;render()});sortMobile.addEventListener('change',()=>{sort.value=sortMobile.value;render()});
document.querySelector('#clear-filters').addEventListener('click',clear);document.querySelector('#empty-clear').addEventListener('click',clear);
document.querySelector('#active-filters').addEventListener('click',(event)=>{const button=event.target.closest('[data-remove]');if(!button)return;if(button.dataset.remove==='size')selectedSizes.delete(Number(button.dataset.value));if(button.dataset.remove==='color')selectedColors.delete(button.dataset.value);if(button.dataset.remove==='price')range.value=maxPrice;render()});
const panel=document.querySelector('#filters-panel'),overlay=document.querySelector('#panel-overlay'),open=document.querySelector('#open-filters');
function closePanel(){panel.classList.remove('is-open');overlay.hidden=true;document.body.classList.remove('no-scroll');open.focus()}
open.addEventListener('click',()=>{panel.classList.add('is-open');overlay.hidden=false;document.body.classList.add('no-scroll');panel.querySelector('button').focus()});document.querySelector('#close-filters').addEventListener('click',closePanel);overlay.addEventListener('click',closePanel);document.addEventListener('keydown',(event)=>{if(event.key==='Escape'&&panel.classList.contains('is-open'))closePanel()});
render();
