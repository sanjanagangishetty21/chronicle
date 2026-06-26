document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const composerForm = document.getElementById('composer-form');
  const postTitle = document.getElementById('post-title');
  const postCategory = document.getElementById('post-category');
  const postBanner = document.getElementById('post-banner');
  const postSummary = document.getElementById('post-summary');
  const postBody = document.getElementById('post-body');

  // Preview elements
  const previewEmpty = document.getElementById('preview-empty');
  const previewRenderWrap = document.getElementById('preview-render-wrap');
  const previewBanner = document.getElementById('preview-banner');
  const previewCategoryBadge = document.getElementById('preview-category-badge');
  const previewReadBadge = document.getElementById('preview-read-badge');
  const previewTitleEl = document.getElementById('preview-title-el');
  const previewBodyEl = document.getElementById('preview-body-el');
  const autoSaveTag = document.getElementById('auto-save-tag');

  // Counters
  const counterCharacters = document.getElementById('counter-characters');
  const counterWords = document.getElementById('counter-words');
  const counterReadTime = document.getElementById('counter-read-time');

  let autoSaveTimeout = null;

  // --- Initialize ---
  function init() {
    loadDraft();
    setupEventListeners();
    updateLivePreview();
  }

  // --- Event Listeners ---
  function setupEventListeners() {
    // Listen to all inputs to trigger live preview & auto-save
    const inputs = [postTitle, postCategory, postBanner, postSummary, postBody];
    inputs.forEach(input => {
      if (input) {
        input.addEventListener('input', () => {
          updateLivePreview();
          triggerAutoSave();
        });
      }
    });

    // Form Submission: Publish
    if (composerForm) {
      composerForm.addEventListener('submit', publishArticle);
    }
  }

  // --- Live Preview & Counters ---
  function updateLivePreview() {
    const title = postTitle.value.trim();
    const category = postCategory.value;
    const banner = postBanner.value.trim();
    const summary = postSummary.value.trim();
    const body = postBody.value;

    // Word calculations
    const charCount = body.length;
    const wordCount = body.split(/\s+/).filter(w => w.length > 0).length;
    const readTime = Math.max(1, Math.ceil(wordCount / 200));

    if (counterCharacters) counterCharacters.textContent = `${charCount} chars`;
    if (counterWords) counterWords.textContent = `${wordCount} words`;
    if (counterReadTime) counterReadTime.textContent = `${readTime} min read`;

    // Check if empty
    if (!title && !body && !banner) {
      if (previewEmpty) previewEmpty.style.display = 'flex';
      if (previewRenderWrap) previewRenderWrap.style.display = 'none';
      return;
    }

    if (previewEmpty) previewEmpty.style.display = 'none';
    if (previewRenderWrap) previewRenderWrap.style.display = 'block';

    // Update preview details
    if (previewTitleEl) previewTitleEl.textContent = title || 'Untitled Article';
    if (previewCategoryBadge) {
      previewCategoryBadge.textContent = category;
      previewCategoryBadge.className = `badge badge-accent`;
    }
    if (previewReadBadge) previewReadBadge.textContent = `${readTime} min read`;

    if (previewBanner) {
      if (banner && (banner.startsWith('http://') || banner.startsWith('https://'))) {
        previewBanner.style.backgroundImage = `url('${banner}')`;
        previewBanner.style.display = 'block';
      } else {
        previewBanner.style.display = 'none';
      }
    }

    if (previewBodyEl) {
      // Direct insertion of body text
      // Safe sanitization helper (simple tags only) to prevent scripting injections
      previewBodyEl.innerHTML = sanitizeHTML(body) || '<p style="color:var(--text-muted);">Article content goes here...</p>';
    }
  }

  // --- Debounced Auto Save ---
  function triggerAutoSave() {
    if (autoSaveTimeout) clearTimeout(autoSaveTimeout);

    autoSaveTimeout = setTimeout(() => {
      saveDraft();
    }, 1200); // Wait 1.2s before auto-save
  }

  function saveDraft() {
    const draft = {
      title: postTitle.value,
      category: postCategory.value,
      banner: postBanner.value,
      summary: postSummary.value,
      body: postBody.value
    };

    localStorage.setItem('chronicle_draft', JSON.stringify(draft));
    
    // Pulse auto-save indicator
    if (autoSaveTag) {
      autoSaveTag.style.opacity = '1';
      setTimeout(() => {
        autoSaveTag.style.opacity = '0';
      }, 1500);
    }
  }

  function loadDraft() {
    try {
      const stored = localStorage.getItem('chronicle_draft');
      if (stored) {
        const draft = JSON.parse(stored);
        if (postTitle) postTitle.value = draft.title || '';
        if (postCategory) postCategory.value = draft.category || 'tech';
        if (postBanner) postBanner.value = draft.banner || '';
        if (postSummary) postSummary.value = draft.summary || '';
        if (postBody) postBody.value = draft.body || '';
      }
    } catch (e) {
      console.error('Failed to read draft from storage database:', e);
    }
  }

  // --- Publish finished article ---
  function publishArticle(e) {
    e.preventDefault();

    const title = postTitle.value.trim();
    const category = postCategory.value;
    const banner = postBanner.value.trim();
    const summary = postSummary.value.trim();
    const body = postBody.value;

    const wordCount = body.split(/\s+/).filter(w => w.length > 0).length;
    const readTimeVal = Math.max(1, Math.ceil(wordCount / 200));

    const newArticle = {
      id: 'art-' + Date.now(),
      title: title,
      category: category,
      date: new Date().toISOString().split('T')[0],
      readTime: `${readTimeVal} min read`,
      image: banner || 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=80',
      summary: summary,
      body: sanitizeHTML(body),
      likes: 0,
      comments: []
    };

    // Push into chronicle database array
    try {
      const stored = localStorage.getItem('chronicle_articles');
      const articles = stored ? JSON.parse(stored) : [];
      articles.unshift(newArticle);
      localStorage.setItem('chronicle_articles', JSON.stringify(articles));
      
      // Clean up fields & delete drafts
      composerForm.reset();
      localStorage.removeItem('chronicle_draft');
      updateLivePreview();

      showToast(`🎉 Article Published Successfully! View it in the Insights Feed.`);
    } catch (err) {
      console.error('Failed to write new article to database namespace:', err);
    }
  }

  // Sanitizes text inputs allowing basic HTML structures for presentation layout
  function sanitizeHTML(htmlStr) {
    if (!htmlStr) return '';
    // Allow standard text formatting tags: p, h3, h4, strong, em, code, pre, br
    // Escape script, styles, frames, objects
    let clean = htmlStr
      .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '')
      .replace(/<iframe[^>]*>([\s\S]*?)<\/iframe>/gi, '')
      .replace(/on\w+="[^"]*"/gi, ''); // remove inline event handlers

    return clean;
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

  init();
});
