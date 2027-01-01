const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
function toggleMenu(open) {
  links.classList.toggle('closed', !open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.hidden = false;
toggleMenu(false);
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
links.onclick = () => toggleMenu(false);
function closeOutside(event) {
  if (!links.classList.contains('closed') && !links.contains(event.target) && !menu.contains(event.target)) toggleMenu(false);
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
matchMedia('(max-width:1020px)').addEventListener('change', () => toggleMenu(false));
window.addEventListener('pageshow', () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

const viewer = document.querySelector('dialog');
if (viewer) {
  const photos = [...document.querySelectorAll('.zoom')];
  const image = viewer.querySelector('img');
  const controls = viewer.querySelector('.controls');
  let current = 0;
  controls.hidden = photos.length < 2;

  function show(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.src = photo.href;
    image.alt = photo.querySelector('img').alt;
    controls.querySelector('span').textContent = (current + 1) + ' / ' + photos.length;
  }

  viewer.querySelector('.close').onclick = () => viewer.close();
  viewer.querySelector('.previous').onclick = () => show(current - 1);
  viewer.querySelector('.next').onclick = () => show(current + 1);
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
  photos.forEach((link, index) => {
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    };
  });
}
