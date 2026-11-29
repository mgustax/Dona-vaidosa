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
document.querySelector('.search-launch-secondary')?.addEventListener('click', () => document.querySelector('.search-launch').click());

const carousel = document.querySelector('.promo-carousel');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.promo-carousel-slide')];
  const dots = [...carousel.querySelectorAll('.promo-carousel-dots button')];
  const previous = carousel.querySelector('.promo-carousel-prev');
  const next = carousel.querySelector('.promo-carousel-next');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let autoplay;
  let touchStart = 0;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const active = position === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.toggleAttribute('inert', !active);
    });
    dots.forEach((dot, position) => {
      const active = position === current;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  function stopAutoplay() { window.clearInterval(autoplay); }
  function startAutoplay() {
    stopAutoplay();
    if (!reduceMotion) autoplay = window.setInterval(() => showSlide(current + 1), 5500);
  }

  previous.addEventListener('click', () => { showSlide(current - 1); startAutoplay(); });
  next.addEventListener('click', () => { showSlide(current + 1); startAutoplay(); });
  dots.forEach((dot, index) => dot.addEventListener('click', () => { showSlide(index); startAutoplay(); }));
  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('focusout', startAutoplay);
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { showSlide(current - 1); startAutoplay(); }
    if (event.key === 'ArrowRight') { showSlide(current + 1); startAutoplay(); }
  });
  carousel.addEventListener('touchstart', (event) => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 50) { showSlide(current + (distance < 0 ? 1 : -1)); startAutoplay(); }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stopAutoplay() : startAutoplay());
  showSlide(0);
  startAutoplay();
}
