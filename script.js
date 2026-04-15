document.addEventListener('DOMContentLoaded', () => {

    // ── Mobile nav toggle ─────────────────────────────────────────
    const toggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (toggle && navLinks) {
        toggle.addEventListener('click', () => navLinks.classList.toggle('open'));
        navLinks.querySelectorAll('a').forEach(a =>
            a.addEventListener('click', () => navLinks.classList.remove('open'))
        );
    }

    // ── Scroll-in animations ──────────────────────────────────────
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('in');
                observer.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

    // ── Navbar border on scroll ───────────────────────────────────
    const nav = document.querySelector('nav');
    if (nav) {
        window.addEventListener('scroll', () => {
            nav.style.borderBottomColor = window.scrollY > 40
                ? 'rgba(148, 163, 184, 0.22)'
                : 'rgba(148, 163, 184, 0.10)';
        }, { passive: true });
    }

    // ── Footer year ───────────────────────────────────────────────
    const yr = document.getElementById('yr');
    if (yr) yr.textContent = new Date().getFullYear();

    // ── YouTube Latest Videos ─────────────────────────────────────
    const videoGrid = document.getElementById('video-grid');
    const videoError = document.getElementById('video-error');
    if (!videoGrid) return; // only runs on pages with the video section

    const CHANNEL_ID = 'UCrd8pNKVbIDtu6lNnS0_cNw';
    const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

    // Hardcoded fallback: 3 latest known videos (used if fetch fails)
    const FALLBACK_VIDEOS = [
        {
            id: 'YmediRTmeUk',
            title: 'The Grand Finale of the Diamond Jubilee & 19th National Jamboree, Lucknow – PART 3',
            date: 'Dec 16, 2025'
        },
        {
            id: '_uHto8cJDfo',
            title: 'The Grand Finale of the Diamond Jubilee & 19th National Jamboree, Lucknow – PART 2',
            date: 'Dec 16, 2025'
        },
        {
            id: '834n2OlMXOI',
            title: 'The Grand Finale of the Diamond Jubilee and 19th National Jamboree, Lucknow – PART 1',
            date: 'Dec 15, 2025'
        }
    ];

    // Try corsproxy.io first, then fall back to hardcoded data
    const PROXY = `https://corsproxy.io/?url=${encodeURIComponent(RSS_URL)}`;

    fetch(PROXY, { signal: AbortSignal.timeout(8000) })
        .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(text => {
            const xml = new DOMParser().parseFromString(text, 'text/xml');
            const items = xml.querySelectorAll('entry');
            if (!items.length) throw new Error('empty feed');

            const videos = Array.from(items).slice(0, 3).map(item => ({
                id: item.querySelector('videoId')?.textContent ?? '',
                title: item.querySelector('title')?.textContent ?? 'Untitled',
                date: (() => {
                    const pub = item.querySelector('published')?.textContent ?? '';
                    return pub ? new Date(pub).toLocaleDateString('en-IN', {
                        year: 'numeric', month: 'short', day: 'numeric'
                    }) : '';
                })()
            }));

            renderVideos(videos);
        })
        .catch(() => {
            // Live fetch failed — render the hardcoded fallback silently
            renderVideos(FALLBACK_VIDEOS);
        });

    function renderVideos(videos) {
        videoGrid.innerHTML = '';
        videos.forEach(({ id, title, date }) => {
            if (!id) return;
            const thumb = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
            const card = document.createElement('div');
            card.className = 'video-card';
            card.innerHTML = `
                <div class="video-thumb-wrap">
                    <img src="${thumb}" alt="${escapeHtml(title)}" loading="lazy">
                    <div class="play-btn" role="button" aria-label="Play ${escapeHtml(title)}">
                        <div class="play-btn-circle">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <polygon points="5,3 19,12 5,21"/>
                            </svg>
                        </div>
                    </div>
                    <div class="video-embed-wrap"></div>
                </div>
                <div class="video-meta">
                    <div class="video-title">${escapeHtml(title)}</div>
                    ${date ? `<div class="video-date">${date}</div>` : ''}
                </div>
            `;

            // Lazy embed on click
            card.querySelector('.video-thumb-wrap').addEventListener('click', function () {
                const embedWrap = this.querySelector('.video-embed-wrap');
                if (embedWrap.classList.contains('active')) return;
                embedWrap.innerHTML = `<iframe
                    src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                    title="${escapeHtml(title)}">
                </iframe>`;
                embedWrap.classList.add('active');
            });

            videoGrid.appendChild(card);
        });
    }

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
});
