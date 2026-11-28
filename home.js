const { categories, products, featuredIds } = window.DV_CATALOG;
const store = window.DV_COMMERCE;
const productCard = (product) => `<article class="store-product-card"><a class="store-product-image" href="./produto.html?id=${product.id}"><img src="${product.image}" alt="${product.name}" loading="lazy"><span>${product.badge}</span></a><div class="store-product-info"><small>${product.category} · ${product.code}</small><h3><a href="./produto.html?id=${product.id}">${product.name}</a></h3><div class="product-colors" aria-label="Cores disponíveis">${product.colors.slice(0,4).map(([name,color])=>`<i style="--color:${color}" title="${name}"></i>`).join('')}</div><div class="card-price"><del>${store.money(product.oldPrice)}</del><strong>${store.money(product.price)}</strong><span>ou 6x de ${store.money(product.price/6)}</span></div></div></article>`;

document.querySelector('#home-categories').innerHTML = categories.map((category) => {
  const product = products[`${category.id}-1`];
  return `<a href="./categoria.html?categoria=${category.id}"><span><img src="${product.image}" alt="" loading="lazy"></span><strong>${category.label}</strong></a>`;
}).join('');
document.querySelector('#featured-products').innerHTML = featuredIds.slice(0,8).map((id) => productCard(products[id])).join('');
const sizes = [...new Set(Object.values(products).flatMap((product) => product.sizes))].sort((a,b)=>a-b);
document.querySelector('#home-sizes').innerHTML = sizes.map((size) => `<a href="./categoria.html?categoria=todos&tamanho=${size}">${size}</a>`).join('');
document.querySelector('.search-launch-secondary').addEventListener('click', () => document.querySelector('.search-launch').click());
