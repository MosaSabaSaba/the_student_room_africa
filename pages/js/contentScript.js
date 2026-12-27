// Hamburger toggle (guarded — not every page has this sidebar)
const hamburgerBtn = document.getElementById('hamburgerBtn');
const leftSidebar = document.getElementById('leftSidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

/* ─────────────────────────────────────────────────────────
   Keep the active sidebar link in view
   ───────────────────────────────────────────────────────── */
function scrollActiveSidebarIntoView(sidebar) {
    if (!sidebar) return;
    const active = sidebar.querySelector('.sidebar-nav li.active');
    if (!active) return;

    const sidebarRect = sidebar.getBoundingClientRect();
    const activeRect  = active.getBoundingClientRect();

    // Already fully visible? Do nothing.
    if (activeRect.top >= sidebarRect.top && activeRect.bottom <= sidebarRect.bottom) {
        return;
    }

    // Centre it in the sidebar viewport.
    const offset =
        activeRect.top
        - sidebarRect.top
        + sidebar.scrollTop
        - (sidebar.clientHeight / 2)
        + (activeRect.height / 2);

    sidebar.scrollTo({ top: Math.max(0, offset), behavior: 'auto' });
}

if (hamburgerBtn && leftSidebar && sidebarOverlay) {
    hamburgerBtn.addEventListener('click', () => {
        leftSidebar.classList.toggle('open');
        sidebarOverlay.classList.toggle('active');

        // When the sidebar just became visible, jump the active link into view.
        if (leftSidebar.classList.contains('open')) {
            // rAF gives the browser a tick to apply the layout from `.open`.
            requestAnimationFrame(() => scrollActiveSidebarIntoView(leftSidebar));
        }
    });
    sidebarOverlay.addEventListener('click', () => {
        leftSidebar.classList.remove('open');
        sidebarOverlay.classList.remove('active');
    });
}

// On initial load, for desktop (sidebar always visible) scroll active link into view.
window.addEventListener('load', () => {
    if (leftSidebar && !leftSidebar.classList.contains('open')) {
        // Only bother on wider screens where the sidebar is statically visible.
        if (window.matchMedia('(min-width: 901px)').matches) {
            scrollActiveSidebarIntoView(leftSidebar);
        }
    }
});

// Copy code
function copyCode(btn, codeId) {
    const pre = document.getElementById(codeId);
    if (!pre) return;
    const text = pre.innerText;
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2000);
    });
}

// Active TOC on scroll (guarded — only runs on pages that have a TOC)
const sections = document.querySelectorAll('h2[id]');
const tocLinks = document.querySelectorAll('.toc-list li');

if (sections.length) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            tocLinks.forEach(li => li.classList.remove('active'));
            const id = entry.target.id;
            document.querySelectorAll(`.toc-list li a[href="#${id}"]`).forEach(a => {
              a.closest('li').classList.add('active');
            });
          }
        });
    }, { rootMargin: '-20% 0px -70% 0px' });

    sections.forEach(s => observer.observe(s));
}

// Show search label based on width (desktop-only search button)
function updateNav() {
    const label = document.querySelector('.search-label');
    if (label) label.style.display = window.innerWidth > 900 ? 'inline' : 'none';
}
window.addEventListener('resize', updateNav);
updateNav();