
/**
 * Scroll interactions:
 * - reveals content as it enters the viewport
 * - gently moves images at a different rate from the page
 * - updates a thin reading-progress line
 *
 * Safe to call after navigate() replaces #content.
 */
function initVillaScrollEffects() {
  const content = document.getElementById('content');
  if (!content) return;

  const progress = document.getElementById('scroll-progress');
  if (progress && !progress.dataset.bound) {
    progress.dataset.bound = 'true';

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      progress.style.width = `${Math.min(100, Math.max(0, amount))}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  const targets = content.querySelectorAll(
    'h1, h2, p, section, .blogg-post, img, iframe, .sun'
  );

  targets.forEach((element, index) => {
    if (element.dataset.scrollReady) return;
    element.dataset.scrollReady = 'true';
    element.dataset.scrollReveal = '';
    if (element.tagName === 'IMG') element.classList.add('scroll-image');
    // A small stagger makes groups of images and text feel intentional.
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 90}ms`;
  });

  const revealItems = content.querySelectorAll('[data-scroll-reveal]');
  if (!('IntersectionObserver' in window)) {
    revealItems.forEach(item => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -7% 0px'
    });

    revealItems.forEach(item => {
      if (!item.classList.contains('is-visible')) observer.observe(item);
    });
  }

  // Subtle image drift; intentionally disabled for reduced-motion users.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const images = [...content.querySelectorAll('img.scroll-image')];
    if (images.length && !window.__villaParallaxBound) {
      window.__villaParallaxBound = true;
      let ticking = false;

      const updateParallax = () => {
        const viewportHeight = window.innerHeight || 1;
        content.querySelectorAll('img.scroll-image').forEach(image => {
          const rect = image.getBoundingClientRect();
          if (rect.bottom < -100 || rect.top > viewportHeight + 100) return;
          const distanceFromCenter = (rect.top + rect.height / 2 - viewportHeight / 2);
          const drift = Math.max(-18, Math.min(18, distanceFromCenter * -0.025));
          image.style.setProperty('--parallax-y', `${drift}px`);
        });
        ticking = false;
      };

      window.addEventListener('scroll', () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      }, { passive: true });
      window.addEventListener('resize', updateParallax);
      updateParallax();
    }
  }
}


/* Scroll-driven page navigation: move through the menu in its existing order. */
const villaPageOrder = ['hem', 'kontakt', 'airbnb', 'blogg', 'galleri&läge'];
let villaScrollNavigationLocked = false;
let villaScrollNavigationUnlockTimer = null;

function changeVillaPageByScroll(direction) {
  if (villaScrollNavigationLocked) return;

  const current = villaPageOrder.indexOf(window.currentPage || 'hem');
  const nextIndex = current + direction;
  if (nextIndex < 0 || nextIndex >= villaPageOrder.length) return;

  villaScrollNavigationLocked = true;
  window.clearTimeout(villaScrollNavigationUnlockTimer);

  navigate(villaPageOrder[nextIndex]);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Prevent a single long trackpad/touch gesture from skipping several pages.
  villaScrollNavigationUnlockTimer = window.setTimeout(() => {
    villaScrollNavigationLocked = false;
  }, 1100);
}

function initVillaScrollPageNavigation() {
  if (window.__villaScrollPageNavigationBound) return;
  window.__villaScrollPageNavigationBound = true;

  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    const movingDown = currentY > lastScrollY;
    const movingUp = currentY < lastScrollY;
    lastScrollY = currentY;

    if (villaScrollNavigationLocked) return;

    const atBottom =
      window.innerHeight + currentY >=
      document.documentElement.scrollHeight - 48;
    const atTop = currentY <= 4;

    if (movingDown && atBottom) {
      changeVillaPageByScroll(1);
      lastScrollY = 0;
    } else if (movingUp && atTop) {
      changeVillaPageByScroll(-1);
      lastScrollY = 0;
    }
  }, { passive: true });

  // Also allow a scroll gesture to advance short pages that do not fill
  // the viewport and therefore cannot produce a normal scroll event.
  window.addEventListener('wheel', event => {
    if (villaScrollNavigationLocked || event.deltaY <= 0) return;

    const atBottom =
      document.documentElement.scrollHeight <= window.innerHeight + 4 ||
      window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48;

    if (atBottom) changeVillaPageByScroll(1);
  }, { passive: true });
}

function navigate(page) {
  const pages = ['hem', 'kontakt', 'airbnb', 'blogg', 'galleri&läge'];

  if (pages.includes(page)) {
      localStorage.setItem('villaLiljeroLastPage', page);
      window.currentPage = page;
      // Hem uses the clean root URL; other views use one stable hash, e.g. /#kontakt.
      const pageUrl = window.location.pathname + window.location.search +
        (page === 'hem' ? '' : `#${page}`);
      window.history.replaceState({ page }, '', pageUrl);
  }

  
   




  if (page === 'hem') {
    content.innerHTML = '<h1>Varmt välkomna till stugan Villa Liljero!</h1> <p class="indexcitat"> <em>"Denna stuga ger en naturnära, skön, ostörd och lugn vistelse på landet."</em> <br> - Besökare </p>, <img src="indexbild1.jpg" class="indexbild1" alt="" title="skog och vatten">, <img src="indexbild2.jpeg" class="indexbild2" alt="" title="landskap"><img src="indexbild3.jpg" class="indexbild3" alt=""> <div class="sun"></div> <div class="elfsight-app-4f41a36a-b7e8-4a2b-a663-680f49514741" data-elfsight-app-lazy="first-activity" title="vädervisning"></div></section>';

    document.getElementById('hem').classList.add('activeclass');

    document.getElementById('kontakt').classList.remove('activeclass');
    document.getElementById('airbnb').classList.remove('activeclass');
    document.getElementById('blogg').classList.remove('activeclass');
    document.getElementById('galleri&läge').classList.remove('activeclass');


  } else if (page === 'kontakt') {
    content.innerHTML = '<h1>Kontakt</h1>, <p class="kontakttext">Kontaktperson beträffande frågor om uthyrning är Susanne Liljekvist Mattsson.</p> <img src="kontaktbild.png" alt="Ring, chatta, smsa, prata!" class="kontaktbild"><div class="sun"></div>';
    document.getElementById('hem').classList.remove('activeclass');
    document.getElementById('kontakt').classList.add('activeclass');
    document.getElementById('airbnb').classList.remove('activeclass');
    document.getElementById('blogg').classList.remove('activeclass');
    document.getElementById('galleri&läge').classList.remove('activeclass');

  } else if (page === 'airbnb') {
    content.innerHTML = '<h1>AirBnB</h1><p class="airbnbtext">AirBnB är den tjänst som används för uthyrning av stugan.<br> <br>Priset för vistelsen är 1200 kr per natt.<br> <br>För de som inte vet något om AirBnB kan tjänsten nås via denne länk:<br> <a href="https://www.airbnb.se" class="airbnblänk">https://www.airbnb.se</a></p><img src="airbnb1.jpg" class="airbnbbild1" alt=""><img src="airbnb2.png" class=airbnbbild2 alt=""><div class="sun"></div>';
    document.getElementById('hem').classList.remove('activeclass');
    document.getElementById('kontakt').classList.remove('activeclass');
    document.getElementById('airbnb').classList.add('activeclass');
    document.getElementById('blogg').classList.remove('activeclass');
    document.getElementById('galleri&läge').classList.remove('activeclass');


  } 


   else if (page === 'blogg') {
    content.innerHTML = '<h1>Blogg</h1>  <div class="sun"></div>  <main class="content"> <section class="blogg-post"> <h2 class="förstadagen">11 juni 2026</h2> <p class="datumett">Här kan den som äger hemsidan lägga in nyheter, uppdateringar eller artiklar.</p> </section> <section class="blogg-post"> <h2 class="andradagen">18 juni 2026</h2> <p class="datumtvå">Varje nytt inlägg kan läggas till som en ny sektion eller i en lista nedan.</p> </section> <img src="bloggbild1.jpeg" class="bloggbild1" alt=""> <img src="bloggbild2.jpeg" class="bloggbild2" alt=""></main>';
    document.getElementById('hem').classList.remove('activeclass');
    document.getElementById('kontakt').classList.remove('activeclass');
    document.getElementById('airbnb').classList.remove('activeclass');
    document.getElementById('blogg').classList.add('activeclass');
    document.getElementById('galleri&läge').classList.remove('activeclass');

  }



    else if (page === 'galleri&läge') {
    content.innerHTML =' <h1>Galleri & läge</h1>     <div class="sun"></div>    <section class="stugansutsida">   <div class="juni2026rubrik"> <h2 class="juni2026rubrik">Stugans utsida</h2> </div>    <picture> <source src="IMG_7998.avif" type="image/avif"> <img src="IMG_7998.jpg" alt="Target image" class="galleribild1" class="target-image"loading="lazy"> </picture>      <p class="lägetext">Stugan ligger på adress Lången 113. Den är byggd högt upp med bokskog, gårdar och golfbana i närheten.</p> </section>      <section> <div class="box"></div><h2 class="stugansinsida">Stugans insida</h2><h2 class="stuganpåkartan">Stugan på kartan</h2><iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2206.725510495235!2d12.787609193859275!3d56.420794271605715!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x465184dd225cef19%3A0x855f4e2be7979d48!2zTMOlbmdlbiAxMTMsIDI2OSA5NCBCw6VzdGFk!5e0!3m2!1ssv!2sse!4v1786910680393!5m2!1ssv!2sse" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" class="map-respnsive"></iframe><picture><source src="insida1.avif" type="image/avif"><img src="insida1.jpg" alt="Target image" class="insida1" loading="lazy"></picture>'





    
    
    document.getElementById('hem').classList.remove('activeclass');
    document.getElementById('kontakt').classList.remove('activeclass');
    document.getElementById('airbnb').classList.remove('activeclass');
    document.getElementById('blogg').classList.remove('activeclass');
        document.getElementById('galleri&läge').classList.add('activeclass');

}

  initVillaScrollEffects();

}









initVillaScrollPageNavigation();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initVillaScrollEffects, { once: true });
} else {
  initVillaScrollEffects();
}









// Light/Dark mode with saved preference
function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  const button = document.getElementById('themeToggle');
  if (button) {
    button.textContent = theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode';
    button.setAttribute('aria-label', theme === 'dark' ? 'Byt till ljust tema' : 'Byt till mörkt tema');
  }
}
function toggleTheme() {
  const current = document.body.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('villaLiljeroTheme', next); } catch (e) {}
}
(function initTheme() {
  let saved = 'light';
  try { saved = localStorage.getItem('villaLiljeroTheme') || 'light'; } catch (e) {}
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => applyTheme(saved), { once: true });
  } else { applyTheme(saved); }
})();










