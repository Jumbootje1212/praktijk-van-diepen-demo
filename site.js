'use strict';

const menu = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigatie');

function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
}

menu.addEventListener('click', () => {
  const opening = menu.getAttribute('aria-expanded') === 'false';
  setMenu(opening);
  if (opening) navigation.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!navigation.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
window.matchMedia('(min-width:961px)').addEventListener('change', () => setMenu(false));

document.querySelectorAll('[data-popup]').forEach(button => {
  const panel = document.getElementById(button.dataset.popup);
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-controls',panel.id);
  button.addEventListener('click', () => {
    panel.showModal();
    panel.scrollTop = 0;
  });
});
document.querySelectorAll('dialog').forEach(panel => {
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.open) {
      event.preventDefault();
      panel.close();
    }
  });
  panel.querySelectorAll('[data-close],a[href^="#"]').forEach(button => {
    button.addEventListener('click', () => panel.close());
  });
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  });
});

const datum = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());
document.querySelector('.afwijking').hidden = !(datum >= '2026-12-01' && datum <= '2026-12-31');

const locaties = [...document.querySelectorAll('[data-wijk]')];
const wissel = document.getElementById('wissel');
const belknop = document.querySelector('.mobielbel');
let huidig = 0;
function selecteer(index) {
  huidig = index;
  locaties.forEach((knop,i) => {
    knop.setAttribute('aria-pressed',String(i===index));
    document.getElementById('wijk-'+i).hidden = i !== index;
    document.getElementById('inloop-'+i).hidden = i !== index;
  });
  const wijk = locaties[index].textContent;
  wissel.querySelector('span').textContent = wijk;
  wissel.setAttribute('aria-label','Wissel naar ' + locaties[1-index].textContent);
  belknop.href = document.querySelector('#wijk-'+index+' .call').href;
  belknop.querySelector('span').textContent = 'Bel ' + wijk;
}
wissel.addEventListener('click', () => selecteer(1-huidig));
locaties.forEach((knop,i) => knop.addEventListener('click', () => selecteer(i)));

const zoeken = document.querySelector('input[type="search"]');
const links = [...document.querySelectorAll('[data-filter]')];
function filter() {
  const term = zoeken.value.trim().toLocaleLowerCase('nl');
  let gevonden = 0;
  for (const link of links) {
    link.hidden = !(link.textContent + ' ' + link.dataset.filter).toLocaleLowerCase('nl').includes(term);
    if (!link.hidden) gevonden++;
  }
  document.getElementById('geen').hidden = gevonden !== 0;
  document.getElementById('aantal').textContent = gevonden ? gevonden + (gevonden === 1 ? ' therapie gevonden' : ' therapieën gevonden') : '';
}
zoeken.addEventListener('input', filter);
document.getElementById('reset').addEventListener('click', () => {
  zoeken.value = '';
  filter();
  zoeken.focus();
});
