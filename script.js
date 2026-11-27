const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}));

const filters=document.querySelectorAll('.filter');
const cards=document.querySelectorAll('.product-card');
filters.forEach(button=>button.addEventListener('click',()=>{
  filters.forEach(item=>item.classList.remove('active'));
  button.classList.add('active');
  cards.forEach(card=>card.classList.toggle('hidden',button.dataset.filter!=='todos'&&card.dataset.category!==button.dataset.filter));
}));

document.querySelectorAll('.favorite').forEach(button=>button.addEventListener('click',()=>{
  const active=button.classList.toggle('active');
  button.textContent=active?'♥':'♡';
  button.setAttribute('aria-pressed',String(active));
}));

const toast=document.querySelector('.selection-toast');
const toastText=toast.querySelector('span');
const toastButton=toast.querySelector('button');
let selectedProduct='';
document.querySelectorAll('.add').forEach(button=>button.addEventListener('click',()=>{
  selectedProduct=button.dataset.product;
  toastText.textContent=`${selectedProduct} foi selecionado`;
  toast.classList.add('visible');
  window.clearTimeout(window.toastTimer);
  window.toastTimer=window.setTimeout(()=>toast.classList.remove('visible'),5000);
}));
toastButton.addEventListener('click',()=>{
  const message=encodeURIComponent(`Oi! Vim pelo site e quero saber mais sobre ${selectedProduct}.`);
  window.open(`https://wa.me/55081984746977?text=${message}`,'_blank','noopener');
});

const carousel=document.querySelector('.hero-carousel');
if(carousel){
  const slides=[...carousel.querySelectorAll('.hero-slide')];
  const dots=[...carousel.querySelectorAll('.carousel-dot')];
  const previous=carousel.querySelector('.carousel-prev');
  const next=carousel.querySelector('.carousel-next');
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current=0;
  let autoplay;
  let touchStart=0;

  const showSlide=index=>{
    current=(index+slides.length)%slides.length;
    slides.forEach((slide,position)=>{
      const active=position===current;
      slide.classList.toggle('is-active',active);
      slide.setAttribute('aria-hidden',String(!active));
    });
    dots.forEach((dot,position)=>{
      const active=position===current;
      dot.classList.toggle('is-active',active);
      dot.setAttribute('aria-selected',String(active));
    });
  };

  const stopAutoplay=()=>window.clearInterval(autoplay);
  const startAutoplay=()=>{
    stopAutoplay();
    if(!reduceMotion) autoplay=window.setInterval(()=>showSlide(current+1),5500);
  };

  previous.addEventListener('click',()=>{showSlide(current-1);startAutoplay();});
  next.addEventListener('click',()=>{showSlide(current+1);startAutoplay();});
  dots.forEach((dot,index)=>dot.addEventListener('click',()=>{showSlide(index);startAutoplay();}));
  carousel.addEventListener('mouseenter',stopAutoplay);
  carousel.addEventListener('mouseleave',startAutoplay);
  carousel.addEventListener('focusin',stopAutoplay);
  carousel.addEventListener('focusout',startAutoplay);
  carousel.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft') showSlide(current-1);
    if(event.key==='ArrowRight') showSlide(current+1);
  });
  carousel.addEventListener('touchstart',event=>{touchStart=event.changedTouches[0].clientX;},{passive:true});
  carousel.addEventListener('touchend',event=>{
    const distance=event.changedTouches[0].clientX-touchStart;
    if(Math.abs(distance)>50){showSlide(current+(distance<0?1:-1));startAutoplay();}
  },{passive:true});

  showSlide(0);
  startAutoplay();
}
