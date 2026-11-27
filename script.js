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
