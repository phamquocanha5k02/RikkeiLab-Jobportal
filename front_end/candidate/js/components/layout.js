import { Header } from './header.js';
import { Footer, handleNewsletter } from './footer.js';
import { getToken, loginPage, signedOutPage, signOut } from '../../../src/services/session.js';
import { initScrollEffects } from '../scroll-effects.js';

let scrollEffectsReady = false;

export function renderLayout() {
  const root = document.body.dataset.root || '.';
  const active = document.body.dataset.page || 'home';
  const signedIn = Boolean(getToken());

  const headerHost = document.querySelector('#site-header');
  if (headerHost) {
    headerHost.innerHTML = Header({ root, active, signedIn, loginPage });
  }

  const footerHost = document.querySelector('#site-footer');
  if (footerHost) {
    footerHost.innerHTML = Footer(root === '.' ? '/candidate/' : `${root}/`);
  }

  const logout = document.querySelector('#logout');
  logout?.addEventListener('click', async () => {
    logout.disabled = true;
    try {
      await signOut();
    } catch (error) {
      alert('Không xác nhận được thu hồi phiên: ' + error.message);
    } finally {
      location.replace(signedOutPage);
    }
  });

  const header = document.querySelector('.site-header');
  if (!scrollEffectsReady) {
    initScrollEffects();
    scrollEffectsReady = true;
  } else if (header) {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  }

  const toggle = header?.querySelector('.nav-toggle');
  const menu = header?.querySelector('#main-nav');
  if (toggle && menu) {
    const setMenu = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    header.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !menu.classList.contains('is-open')) return;
      setMenu(false);
      toggle.focus();
    });
  }

  document.querySelector('#newsletter-form')?.addEventListener('submit', handleNewsletter);
}
