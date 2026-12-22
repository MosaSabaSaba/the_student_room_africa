/* ═══════════════════════════════════════════════════════════════
   mobileNav.js
   WhatsApp-style mobile navigation for CONTENT PAGES ONLY.
   ═══════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════
   mobileNav.js
   WhatsApp-style mobile navigation for CONTENT PAGES ONLY.
   Also handles shared country + subject context (no extra files).
   ═══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    const ROOT = document.body.getAttribute('data-root') || '';

    /* ─────────────────────────────────────────────────────────
       SHARED SUBJECT / COUNTRY STORE
       Persists across pages and visits (90-day window).
       ───────────────────────────────────────────────────────── */
    const STORE_KEY = 'tsra.currentContext.v1';
    const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 90; // 90 days

    const SubjectStore = {
        set(ctx) {
            const record = {
                country:   ctx.country   || null,
                countryId: ctx.countryId || null,
                subject:   ctx.subject   || null,
                subjectId: ctx.subjectId || null,
                url:       ctx.url       || null,
                ts:        Date.now()
            };
            try { localStorage.setItem(STORE_KEY, JSON.stringify(record)); } catch (_) {}
            try { sessionStorage.setItem(STORE_KEY, JSON.stringify(record)); } catch (_) {}
            return record;
        },

        get() {
            let rec = null;
            try {
                rec = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') ||
                      JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
            } catch (_) {}
            if (!rec || !rec.ts || (Date.now() - rec.ts) > MAX_AGE_MS) {
                this.clear();
                return null;
            }
            return rec;
        },

        countryId() {
            const r = this.get();
            return (r && r.countryId) ? r.countryId : null;
        },

        subjectId() {
            const r = this.get();
            return (r && r.subjectId) ? r.subjectId : null;
        },

        urlFor(page) {
            const c = this.countryId() || 'lesotho';
            const s = this.subjectId() || 'maths';
            return ROOT + 'pages/' + c + '/' + s + '/' + page;
        },

        clear() {
            try { localStorage.removeItem(STORE_KEY); } catch (_) {}
            try { sessionStorage.removeItem(STORE_KEY); } catch (_) {}
        }
    };

    // Make it available to country pages (lesotho.html etc.) and any other script.
    window.SubjectStore = SubjectStore;

    /* ─────────────────────────────────────────────────────────
       AUTO-DETECT COUNTRY + SUBJECT FROM CURRENT URL
       /pages/lesotho/lesotho.html                  → country=lesotho, subject=null
       /pages/lesotho/maths/past-papers.html        → country=lesotho, subject=maths
       /pages/south-africa/maths/tracker.html       → country=south-africa, subject=maths
       ───────────────────────────────────────────────────────── */
    function parseLocation() {
        const parts = window.location.pathname.split('/').filter(Boolean);
        const pagesIdx = parts.indexOf('pages');

        let countryId = null;
        let subjectId = null;

        if (pagesIdx >= 0 && parts.length >= pagesIdx + 2) {
            countryId = parts[pagesIdx + 1] || null;
            // A subject folder has a child page after it, e.g. /pages/lesotho/maths/tracker.html
            if (parts.length >= pagesIdx + 4) {
                subjectId = parts[pagesIdx + 2] || null;
            }
        }
        return { countryId, subjectId };
    }

    const LOC = parseLocation();

    // If we're inside a subject folder, keep the store in sync with the URL.
    if (LOC.countryId && LOC.subjectId) {
        const stored = SubjectStore.get() || {};
        if (stored.countryId !== LOC.countryId || stored.subjectId !== LOC.subjectId) {
            SubjectStore.set({
                country:   stored.country   || null,
                countryId: LOC.countryId,
                subject:   stored.subject   || null,
                subjectId: LOC.subjectId,
                url:       stored.url       || null
            });
        }
    }

    // Resolve the country + subject to use for this page's nav.
    // URL wins if we're inside a subject folder; otherwise use stored; otherwise fallback.
    const storedNow = SubjectStore.get() || {};
    const COUNTRY_ID = (LOC.countryId && LOC.subjectId ? LOC.countryId : null)
                    || storedNow.countryId
                    || LOC.countryId
                    || 'lesotho';
    const SUBJECT_ID = (LOC.countryId && LOC.subjectId ? LOC.subjectId : null)
                    || storedNow.subjectId
                    || 'maths';

    const SUBJECT_BASE = ROOT + 'pages/' + COUNTRY_ID + '/' + SUBJECT_ID + '/';

    /* ─────────────────────────────────────────────────────────
       NAV ITEMS
       ───────────────────────────────────────────────────────── */
    const NAV_ITEMS = [
        {
            label: 'Study Guides',
            href: SUBJECT_BASE + 'conversions.html',
            bodyClass: 'nav-study-guides',
            match: ['conversions', 'interest', 'linear-equations', 'functions', 'lgcse'],
            icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 5c-1.11-.64-2.58-1-4-1-2.52 0-5.1.8-7 2-1.9-1.2-4.48-2-7-2-1.42 0-2.89.36-4 1v15c1.11-.64 2.58-1 4-1 2.52 0 5.1.8 7 2 1.9-1.2 4.48-2 7-2 1.42 0 2.89.36 4 1V5zm-2 13c-1.2-.5-2.61-.7-4-.7-2.52 0-5.1.8-7 2V7c1.9-1.2 4.48-2 7-2 1.39 0 2.8.2 4 .7v12z"/></svg>'
        },
        {
            label: 'Tracker',
            href: SUBJECT_BASE + 'tracker.html',
            bodyClass: 'nav-tracker',
            match: ['tracker'],
            icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>'
        },
        {
            label: 'Question Bank',
            href: SUBJECT_BASE + 'questionBank/question-bank.html',
            bodyClass: 'nav-question-bank',
            match: ['question-bank', 'questionbank'],
            icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5.5 11h-2v-2h2v2zm1.07-5.75c-.32.46-.77.71-1.16 1.05-.44.38-.91.83-.91 1.7h-2c0-1.44.62-1.97 1.16-2.42.36-.31.68-.58.89-.92.22-.34.35-.78.35-1.16 0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5h-2c0-2.48 2.02-4.5 4.5-4.5s4.5 2.02 4.5 4.5c0 .73-.25 1.35-.93 1.75z"/></svg>'
        },
        {
            label: 'Past Papers',
            href: SUBJECT_BASE + 'past-papers.html',
            bodyClass: 'nav-past-papers',
            match: ['past-paper'],
            icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>'
        }
    ];

    function detectActiveIndex() {
        for (let i = 0; i < NAV_ITEMS.length; i++) {
            const cls = NAV_ITEMS[i].bodyClass;
            if (cls && document.body.classList.contains(cls)) return i;
        }

        const path = window.location.pathname.toLowerCase();
        const fallbackOrder = [2, 1, 3, 0];
        for (const i of fallbackOrder) {
            for (const key of NAV_ITEMS[i].match) {
                if (path.indexOf(key) !== -1) return i;
            }
        }
        return -1;
    }

    function buildBottomNav() {
        if (document.querySelector('.bottom-nav')) return;

        const activeIndex = detectActiveIndex();

        const nav = document.createElement('nav');
        nav.className = 'bottom-nav';
        nav.setAttribute('aria-label', 'Main sections');

        const inner = document.createElement('div');
        inner.className = 'bottom-nav-inner';

        NAV_ITEMS.forEach((item, index) => {
            const a = document.createElement('a');
            a.className = 'bottom-nav-item' + (index === activeIndex ? ' active' : '');
            a.href = item.href;
            a.innerHTML = '<span class="nav-icon">' + item.icon + '</span><span class="nav-label">' + item.label + '</span>';
            inner.appendChild(a);
        });

        nav.appendChild(inner);
        document.body.appendChild(nav);
        document.body.classList.add('has-bottom-nav');
    }

    function buildMobileSearchBar() {
        if (document.querySelector('.mobile-search-row')) return;

        const topNav = document.querySelector('.top-nav');
        if (!topNav) return;

        const row = document.createElement('div');
        row.className = 'mobile-search-row';
        row.innerHTML = '<pagefind-modal-trigger aria-label="Search"></pagefind-modal-trigger>';

        topNav.insertAdjacentElement('afterend', row);
    }

    function restyleHamburgerIcon() {
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        if (!hamburgerBtn) return;

        hamburgerBtn.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
            'stroke-linecap="round" stroke-linejoin="round">' +
                '<rect x="3" y="4" width="18" height="16" rx="2"/>' +
                '<line x1="9" y1="4" x2="9" y2="20"/>' +
                '<line x1="5.5" y1="8" x2="6.5" y2="8"/>' +
                '<line x1="5.5" y1="11.5" x2="6.5" y2="11.5"/>' +
                '<line x1="5.5" y1="15" x2="6.5" y2="15"/>' +
            '</svg>';
        hamburgerBtn.setAttribute('aria-label', 'Open topics menu');
    }

    buildBottomNav();
    buildMobileSearchBar();
    restyleHamburgerIcon();
})();