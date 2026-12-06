/* Home: follower disc over the main project cards (precise pointers only). */
(() => {
  const disc = document.querySelector('.feat-cursor');
  if (!disc || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  let x = -200, y = -200, tx = x, ty = y, raf = 0;
  const loop = () => { x += (tx - x) * .22; y += (ty - y) * .22; disc.style.setProperty('--x', x + 'px'); disc.style.setProperty('--y', y + 'px'); raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0; };
  document.querySelectorAll('.feat').forEach(card => {
    const cs = getComputedStyle(card);
    card.addEventListener('pointerenter', e => { tx = x = e.clientX; ty = y = e.clientY; disc.style.setProperty('--c', cs.getPropertyValue('--acc')); disc.style.setProperty('--ci', cs.getPropertyValue('--acc-ink')); loop(); disc.classList.add('on'); });
    card.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; disc.classList.add('on'); if (!raf) raf = requestAnimationFrame(loop); });
    card.addEventListener('pointerleave', () => disc.classList.remove('on'));
  });
  addEventListener('scroll', () => disc.classList.remove('on'), { passive: true });
})();
