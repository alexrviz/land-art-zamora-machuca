const gallery = document.querySelector('.vslides');
const controls = document.querySelector('.gallery-controls');
const slides = Array.from(gallery.querySelectorAll('.vslide'));
const previous = controls.querySelector('.previous');
const next = controls.querySelector('.next');
const position = controls.querySelector('.position');
let current = 0;

function showPosition(index) {
  current = index;
  position.textContent = `${current + 1} / ${slides.length}`;
  previous.setAttribute('aria-disabled', String(current === 0));
  next.setAttribute('aria-disabled', String(current === slides.length - 1));
}

function goTo(index) {
  const target = Math.max(0, Math.min(index, slides.length - 1));
  if (target === current) return;

  gallery.scrollTo({
    top: slides[target].offsetTop - slides[0].offsetTop,
    behavior: 'instant',
  });
  showPosition(target);
}

previous.addEventListener('click', () => goTo(current - 1));
next.addEventListener('click', () => goTo(current + 1));

gallery.addEventListener('scroll', () => {
  const index = Math.round(gallery.scrollTop / slides[0].offsetHeight);
  if (index >= 0 && index < slides.length && index !== current) showPosition(index);
}, { passive: true });

gallery.addEventListener('keydown', (event) => {
  const destination = {
    ArrowUp: current - 1,
    PageUp: current - 1,
    ArrowDown: current + 1,
    PageDown: current + 1,
    Home: 0,
    End: slides.length - 1,
  }[event.key];

  if (typeof destination !== 'number' || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  goTo(destination);
});

showPosition(0);
controls.hidden = false;
