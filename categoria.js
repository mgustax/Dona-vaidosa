const {categories,products}=window.DV_CATALOG;
const params=new URLSearchParams(location.search);
const requested=params.get('categoria');
const category=categories.find(item=>item.id===requested)||categories[0];
const categoryProducts=Object.values(products).filter(product=>product.categoryId===category.id);
const currency=value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const readStorage=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let favorites=readStorage('dona-vaidosa-favorites',[]).filter(id=>products[id]);
let selectedSizes=new Set();
let selectedColors=new Set();

document.title=`${category.label} — Dona Vaidosa`;
document.querySelector('#category-title').textContent=category.label;
document.querySelector('#breadcrumb-category').textContent=category.label;
document.querySelector('#category-description').textContent=`Descubra os modelos de ${category.label.toLowerCase()} selecionados para combinar conforto, personalidade e estilo em cada ocasião.`;
document.querySelector('#category-total').textContent=`${categoryProducts.length} modelos`;
document.querySelector('#category-cart-count').textContent=readStorage('dona-vaidosa-cart',[]).reduce((total,item)=>total+(item.quantity||0),0);

document.querySelector('#category-switcher').innerHTML=categories.map(item=>`<a class="${item.id===category.id?'is-active':''}" href="./categoria.html?categoria=${encodeURIComponent(item.id)}">${item.label}</a>`).join('');

const sizes=[...new Set(categoryProducts.flatMap(product=>product.sizes))].sort((a,b)=>a-b);
const colors=[...new Map(categoryProducts.flatMap(product=>product.colors).map(color=>[color[0],color])).values()];
const sizeField=document.querySelector('#size-filter');
sizeField.hidden=!sizes.length;
document.querySelector('#size-options').innerHTML=sizes.map(size=>`<button class="filter-option" type="button" data-size="${size}">${size}</button>`).join('');
document.querySelector('#color-options').innerHTML=colors.map(([name,value])=>`<button class="filter-option color-filter" type="button" data-color="${name}"><i style="--filter-color:${value}"></i>${name}</button>`).join('');

const range=document.querySelector('#price-range');
const rangeOutput=document.querySelector('#price-output');
const maxPrice=Math.ceil(Math.max(...categoryProducts.map(product=>product.price))/10)*10;
range.max=maxPrice;range.value=maxPrice;
const sort=document.querySelector('#sort-products');
const grid=document.querySelector('#category-product-grid');
const noResults=document.querySelector('#no-results');

const updateFilterButtons=()=>{
  document.querySelectorAll('[data-size]').forEach(button=>button.classList.toggle('is-active',selectedSizes.has(Number(button.dataset.size))));
  document.querySelectorAll('[data-color]').forEach(button=>button.classList.toggle('is-active',selectedColors.has(button.dataset.color)));
};
const render=()=>{
  rangeOutput.textContent=`Até ${currency(Number(range.value))}`;
  let filtered=categoryProducts.filter(product=>(!selectedSizes.size||product.sizes.some(size=>selectedSizes.has(size)))&&(!selectedColors.size||product.colors.some(([name])=>selectedColors.has(name)))&&product.price<=Number(range.value));
  if(sort.value==='price-asc')filtered.sort((a,b)=>a.price-b.price);
  if(sort.value==='price-desc')filtered.sort((a,b)=>b.price-a.price);
  if(sort.value==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  document.querySelector('#results-count').textContent=`${filtered.length} ${filtered.length===1?'modelo encontrado':'modelos encontrados'}`;
  noResults.hidden=Boolean(filtered.length);
  grid.hidden=!filtered.length;
  grid.innerHTML=filtered.map(product=>`<article class="category-card" data-id="${product.id}"><button class="category-card-favorite${favorites.includes(product.id)?' is-active':''}" type="button" aria-label="Favoritar ${product.name}" aria-pressed="${favorites.includes(product.id)}">${favorites.includes(product.id)?'♥':'♡'}</button><button class="category-card-image" type="button" aria-label="Ver ${product.name}"><img src="${product.image}" alt="${product.name}" loading="lazy"></button><div class="category-card-info"><span>${product.badge}</span><h2>${product.name}</h2><p>${currency(product.price)}</p></div></article>`).join('');
};

document.querySelector('#size-options').addEventListener('click',event=>{const button=event.target.closest('[data-size]');if(!button)return;const value=Number(button.dataset.size);selectedSizes.has(value)?selectedSizes.delete(value):selectedSizes.add(value);updateFilterButtons();render();});
document.querySelector('#color-options').addEventListener('click',event=>{const button=event.target.closest('[data-color]');if(!button)return;const value=button.dataset.color;selectedColors.has(value)?selectedColors.delete(value):selectedColors.add(value);updateFilterButtons();render();});
range.addEventListener('input',render);sort.addEventListener('change',render);
document.querySelector('#clear-filters').addEventListener('click',()=>{selectedSizes.clear();selectedColors.clear();range.value=maxPrice;sort.value='featured';updateFilterButtons();render();});
grid.addEventListener('click',event=>{const card=event.target.closest('.category-card');if(!card)return;const id=card.dataset.id;if(event.target.closest('.category-card-favorite')){favorites=favorites.includes(id)?favorites.filter(item=>item!==id):[...favorites,id];localStorage.setItem('dona-vaidosa-favorites',JSON.stringify(favorites));render();return;}location.href=`./produto.html?id=${encodeURIComponent(id)}`;});
render();
