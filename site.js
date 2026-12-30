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
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

const viewer = document.querySelector('dialog');
if (viewer) {
  viewer.querySelector('button').onclick = () => viewer.close();
  document.querySelectorAll('.zoom').forEach(link => {
    link.onclick = event => {
      event.preventDefault();
      const image = viewer.querySelector('img');
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      viewer.showModal();
    };
  });
}
