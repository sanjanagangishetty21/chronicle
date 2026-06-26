document.addEventListener('DOMContentLoaded', () => {
  // --- Article Feed Database ---
  const defaultArticles = [
    {
      id: 'art-1',
      title: 'Designing the Next-Gen Cyber-Deck Interface',
      category: 'design',
      date: '2026-06-18',
      readTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=80',
      summary: 'Explore the ergonomic principles, terminal screen layouts, volumetric fonts, and HSL spectrum coordinates for high-fidelity authoring consoles.',
      body: '<p>Ergonomics and sensory feedback dictate the modern authoring environment. As hardware interfaces evolve towards sub-dermal node arrays, the cyber-deck remains the primary instrument for intensive decryption and writing tasks.</p><p>We examine the grid-spacing rules of the 75% console layout, highlighting how the tactility of mechanical linear switches (pre-lubed for dampening acoustic noise) reduces hand stress. Volumetric displays present a unique design challenge: without physical frame boundaries, fonts must rely on drop shadows and circadian HSL hues to remain readable in varying light channels.</p>',
      likes: 24,
      comments: [
        { user: 'Hacker X', text: 'Love the HSL variable color palette choices.' },
        { user: 'Elena R.', text: 'The typography rules are really clear.' }
      ]
    },
    {
      id: 'art-2',
      title: 'Synaptic Bandwidth Benchmarks in Sub-Dermal Linkages',
      category: 'tech',
      date: '2026-06-20',
      readTime: '7 min read',
      image: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=600&auto=format&fit=crop&q=80',
      summary: 'Reviewing recent benchmarks and bio-silicon processor latencies during direct neural transfer experiments.',
      body: '<p>Direct synaptic link networks demand low latencies. By implementing sub-dermal node transceivers powered by bio-electric glucose cells, we achieve a transmission rate of 2.4 Tbps.</p><p>During benchmark evaluations, bio-silicon quad-core processors showed a 14% improvement in thermal dissipation compared to legacy fiber optic links. We trace the signal path from the user\'s motor cortex, through the hardware AES decryption node, to the local terminal workspace. Review the data plots inside your analytics workspace dashboard for detailed numbers.</p>',
      likes: 42,
      comments: []
    },
    {
      id: 'art-3',
      title: 'A Pragmatic Guide to Volumetric Holo-Voxel Alignment',
      category: 'coding',
      date: '2026-06-22',
      readTime: '6 min read',
      image: 'https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=600&auto=format&fit=crop&q=80',
      summary: 'Learn matrix grid alignment algorithms to project three-dimensional structures without voxel distortion.',
      body: '<p>Volumetric holo-projector nodes project voxels in three-dimensional space. To align these projections with the viewer\'s retinas, coordinate matrix transformations are required.</p><p>This post maps out the coordinate calculation code in Javascript using basic vectors. We handle camera distortion matrices and apply low-pass filtering to eliminate rendering jitter. The result is a highly stable 3D hologram workspace that stays anchored relative to user head coordinates.</p>',
      likes: 19,
      comments: [
        { user: 'Kaelen R.', text: 'Very clean math. The retinal projection code runs flawlessly.' }
      ]
    },
    {
      id: 'art-4',
      title: 'Urban Drone Networks and Post-Silicon Logistics',
      category: 'future',
      date: '2026-06-25',
      readTime: '8 min read',
      image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600&auto=format&fit=crop&q=80',
      summary: 'Analyzing autonomous cargo drone routing matrices, package distribution nodes, and local grid traffic metrics.',
      body: '<p>With legacy land delivery grids overloaded, autonomous drone delivery networks have taken over logistics inside major urban centers.</p><p>Using real-time telemetry algorithms, package distribution hubs route drones dynamically around wind streams and flight paths. We detail how decentralization prevents network bottlenecks and ensures that modular device shipments arrive in perfect order within standard cycles.</p>',
      likes: 33,
      comments: []
    }
  ];

  // --- State Variables ---
  let articles = [];
  let userLikes = {}; // Tracks article ID -> true/false
  let selectedCategory = 'all';
  let searchQuery = '';
  let activeLayout = 'grid'; // 'grid' or 'list'
  let currentArticle = null;

  // --- DOM Elements ---
  const articleGrid = document.getElementById('article-grid');
  const searchInput = document.getElementById('article-search');
  const categoryPills = document.querySelectorAll('.category-pill');
  const gridLayoutBtn = document.getElementById('layout-grid-btn');
  const listLayoutBtn = document.getElementById('layout-list-btn');

  // Modal elements
  const articleModal = document.getElementById('article-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const modalBanner = document.getElementById('modal-banner');
  const modalCategory = document.getElementById('modal-category');
  const modalDate = document.getElementById('modal-date');
  const modalRead = document.getElementById('modal-read');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCommentsList = document.getElementById('modal-comments-list');
  const commentForm = document.getElementById('comment-form');
  const commentInput = document.getElementById('comment-input');

  // --- Initialize ---
  function init() {
    loadArticles();
    loadLikes();
    loadLayoutSetting();
    setupEventListeners();
    renderFeed();
  }

  // --- Local Storage Hooks ---
  function loadArticles() {
    try {
      const stored = localStorage.getItem('chronicle_articles');
      if (stored) {
        articles = JSON.parse(stored);
      } else {
        articles = defaultArticles;
        localStorage.setItem('chronicle_articles', JSON.stringify(articles));
      }
    } catch (e) {
      console.error('Failed to load articles from storage:', e);
      articles = defaultArticles;
    }
  }

  function saveArticles() {
    localStorage.setItem('chronicle_articles', JSON.stringify(articles));
  }

  function loadLikes() {
    try {
      const stored = localStorage.getItem('chronicle_user_likes');
      if (stored) {
        userLikes = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load user likes map:', e);
    }
  }

  function saveLikes() {
    localStorage.setItem('chronicle_user_likes', JSON.stringify(userLikes));
  }

  function loadLayoutSetting() {
    const stored = localStorage.getItem('chronicle_layout');
    if (stored === 'list') {
      activeLayout = 'list';
      if (listLayoutBtn) listLayoutBtn.classList.add('active');
      if (gridLayoutBtn) gridLayoutBtn.classList.remove('active');
      if (articleGrid) articleGrid.classList.add('list-view');
    }
  }

  // --- Setup Event Actions ---
  function setupEventListeners() {
    // Search input
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderFeed();
      });
    }

    // Category filter pills
    categoryPills.forEach(pill => {
      pill.addEventListener('click', () => {
        categoryPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        selectedCategory = pill.dataset.category;
        renderFeed();
      });
    });

    // Layout buttons
    if (gridLayoutBtn) {
      gridLayoutBtn.addEventListener('click', () => {
        gridLayoutBtn.classList.add('active');
        if (listLayoutBtn) listLayoutBtn.classList.remove('active');
        activeLayout = 'grid';
        if (articleGrid) articleGrid.classList.remove('list-view');
        localStorage.setItem('chronicle_layout', 'grid');
      });
    }
    if (listLayoutBtn) {
      listLayoutBtn.addEventListener('click', () => {
        listLayoutBtn.classList.add('active');
        if (gridLayoutBtn) gridLayoutBtn.classList.remove('active');
        activeLayout = 'list';
        if (articleGrid) articleGrid.classList.add('list-view');
        localStorage.setItem('chronicle_layout', 'list');
      });
    }

    // Modal Close
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', closeModal);
    }
    if (articleModal) {
      articleModal.addEventListener('click', (e) => {
        if (e.target === articleModal) closeModal();
      });
    }

    // Modal comments submit
    if (commentForm) {
      commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = commentInput.value.trim();
        if (!text || !currentArticle) return;

        const newComment = {
          user: 'Guest Operator',
          text: text
        };

        // Append comment locally and save
        const articleRef = articles.find(a => a.id === currentArticle.id);
        if (articleRef) {
          articleRef.comments.push(newComment);
          saveArticles();
          
          commentInput.value = '';
          renderModalComments(articleRef);
          
          // Re-render feed cards to sync comment indicators
          renderFeed();
        }
      });
    }
  }

  // --- Rendering Feed Cards ---
  function renderFeed() {
    if (!articleGrid) return;
    articleGrid.innerHTML = '';

    // Filter
    const filtered = articles.filter(art => {
      const matchesCategory = selectedCategory === 'all' || art.category === selectedCategory;
      const matchesSearch = art.title.toLowerCase().includes(searchQuery) ||
                            art.summary.toLowerCase().includes(searchQuery) ||
                            art.body.toLowerCase().includes(searchQuery);
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      articleGrid.innerHTML = `
        <div class="empty-state">
          <p>No publishing entries match your query telemetry parameters.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(art => {
      const isLiked = !!userLikes[art.id];
      const li = document.createElement('li');
      li.className = 'glass-card article-card';
      
      li.innerHTML = `
        <div class="article-photo-frame">
          <img src="${art.image}" alt="${escapeHTML(art.title)}" class="article-photo" loading="lazy">
        </div>
        <div class="article-info-body">
          <div class="article-meta-row">
            <span class="badge badge-primary">${art.category}</span>
            <span class="meta-item">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right: 0.25rem;">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              ${art.readTime}
            </span>
          </div>
          <h4 class="article-card-title">${escapeHTML(art.title)}</h4>
          <p class="article-card-summary">${escapeHTML(art.summary)}</p>
          <div class="article-card-footer">
            <a href="#" class="read-more-link">
              Read Article
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </a>
            <button class="like-btn ${isLiked ? 'liked' : ''}" aria-label="Like post">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              <span class="like-count">${art.likes}</span>
            </button>
          </div>
        </div>
      `;

      // Handle card clicks (excluding footer buttons)
      li.addEventListener('click', (e) => {
        if (!e.target.closest('.like-btn') && !e.target.closest('.read-more-link') && e.target.tagName !== 'BUTTON') {
          openModal(art);
        }
      });

      const readMore = li.querySelector('.read-more-link');
      readMore.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(art);
      });

      // Handle likes trigger
      const likeBtn = li.querySelector('.like-btn');
      likeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleLike(art, likeBtn);
      });

      articleGrid.appendChild(li);
    });
  }

  // --- Likes Toggle Trigger ---
  function toggleLike(article, btnEl) {
    const isLiked = !!userLikes[article.id];
    const countSpan = btnEl.querySelector('.like-count');
    
    // Find index of this article
    const artIndex = articles.findIndex(a => a.id === article.id);
    if (artIndex === -1) return;

    if (isLiked) {
      userLikes[article.id] = false;
      articles[artIndex].likes = Math.max(0, articles[artIndex].likes - 1);
      btnEl.classList.remove('liked');
      showToast(`Removed like from: ${article.title}`);
    } else {
      userLikes[article.id] = true;
      articles[artIndex].likes += 1;
      btnEl.classList.add('liked');
      showToast(`Liked article: ${article.title}`);
    }

    countSpan.textContent = articles[artIndex].likes;
    saveLikes();
    saveArticles();
  }

  // --- Details Modal Display ---
  function openModal(article) {
    currentArticle = article;
    if (!articleModal) return;

    modalBanner.innerHTML = `<img src="${article.image}" alt="${escapeHTML(article.title)}" class="modal-banner-photo">`;
    modalCategory.textContent = article.category;
    modalDate.textContent = article.date;
    modalRead.textContent = article.readTime;
    modalTitle.textContent = article.title;
    modalBody.innerHTML = article.body;

    renderModalComments(article);

    articleModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function renderModalComments(article) {
    if (!modalCommentsList) return;
    modalCommentsList.innerHTML = '';

    if (article.comments.length === 0) {
      modalCommentsList.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem; font-style: italic;">No comments logged yet. Be the first to start the discussion!</p>`;
      return;
    }

    article.comments.forEach(c => {
      const div = document.createElement('div');
      div.className = 'comment-item';
      div.innerHTML = `
        <div class="comment-user-row">
          <span>${escapeHTML(c.user)}</span>
          <span style="font-size: 0.72rem; color: var(--text-muted);">Operator</span>
        </div>
        <p class="comment-comment">"${escapeHTML(c.text)}"</p>
      `;
      modalCommentsList.appendChild(div);
    });
  }

  function closeModal() {
    if (articleModal) {
      articleModal.classList.remove('active');
      document.body.style.overflow = '';
      currentArticle = null;
    }
  }

  // --- Dynamic Toast notifications ---
  function showToast(message) {
    let toast = document.getElementById('purchase-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'purchase-toast';
      toast.className = 'toast-notification';
      toast.innerHTML = `
        <span class="toast-icon">✓</span>
        <span class="toast-message"></span>
      `;
      document.body.appendChild(toast);
    }
    
    toast.querySelector('.toast-message').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  init();
});
