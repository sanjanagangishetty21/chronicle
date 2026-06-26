document.addEventListener('DOMContentLoaded', () => {
  // --- State Variables ---
  let articles = [];
  let userLikes = {};
  let tickets = [];

  // --- DOM Elements ---
  const statsArticles = document.getElementById('stats-articles');
  const statsArticlesType = document.getElementById('stats-articles-type');
  const statsLikes = document.getElementById('stats-likes');
  const statsLikesAvg = document.getElementById('stats-likes-avg');
  const statsTickets = document.getElementById('stats-tickets');
  const statsTicketsRatio = document.getElementById('stats-tickets-ratio');

  const chartViewport = document.getElementById('chart-viewport');
  const ticketForm = document.getElementById('ticket-form');
  const ticketInput = document.getElementById('ticket-input');
  const ticketList = document.getElementById('ticket-list');
  const clearTicketsBtn = document.getElementById('clear-tickets-btn');
  const logsTbody = document.getElementById('logs-tbody');

  // --- Initialize ---
  function init() {
    loadArticles();
    loadLikes();
    loadTickets();
    
    updateStats();
    renderChart();
    renderTicketsList();
    renderLogsTable();
    
    setupEventListeners();
  }

  // --- Data Loaders ---
  function loadArticles() {
    try {
      const stored = localStorage.getItem('chronicle_articles');
      if (stored) {
        articles = JSON.parse(stored);
      } else {
        // Fallback to empty if not found, though blog.js usually creates them
        articles = [];
      }
    } catch (e) {
      console.error('Failed to load articles for dashboard stats:', e);
      articles = [];
    }
  }

  function loadLikes() {
    try {
      const stored = localStorage.getItem('chronicle_user_likes');
      if (stored) {
        userLikes = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load user likes for dashboard:', e);
    }
  }

  function loadTickets() {
    try {
      const stored = localStorage.getItem('chronicle_tickets');
      if (stored) {
        tickets = JSON.parse(stored);
      } else {
        // Default task outlines if none exist
        tickets = [
          { id: 't-1', text: 'Research neural interface HSL layout grids', completed: true },
          { id: 't-2', text: 'Draft synaptic bandwidth benchmark results', completed: false },
          { id: 't-3', text: 'Write guide for volumetric alignment', completed: false },
          { id: 't-4', text: 'Formulate urban drone routing algorithms', completed: false }
        ];
        saveTickets();
      }
    } catch (e) {
      console.error('Failed to load checklist tickets:', e);
    }
  }

  function saveTickets() {
    localStorage.setItem('chronicle_tickets', JSON.stringify(tickets));
  }

  // --- Calculate and Display Stats ---
  function updateStats() {
    // 1. Articles Published
    const articleCount = articles.length;
    if (statsArticles) {
      statsArticles.textContent = articleCount;
    }
    if (statsArticlesType) {
      statsArticlesType.textContent = articleCount === 1 ? '1 published article' : `${articleCount} published articles`;
    }

    // 2. Aggregated Likes
    const totalLikes = articles.reduce((sum, art) => sum + (art.likes || 0), 0);
    if (statsLikes) {
      statsLikes.textContent = totalLikes;
    }
    if (statsLikesAvg) {
      const avg = articleCount > 0 ? (totalLikes / articleCount).toFixed(1) : '0.0';
      statsLikesAvg.textContent = `${avg} average likes per article`;
    }

    // 3. Outlines checked / completion ratio
    const totalTickets = tickets.length;
    const completedTickets = tickets.filter(t => t.completed).length;
    if (statsTickets) {
      statsTickets.textContent = `${completedTickets} / ${totalTickets}`;
    }
    if (statsTicketsRatio) {
      const ratio = totalTickets > 0 ? Math.round((completedTickets / totalTickets) * 100) : 0;
      statsTicketsRatio.textContent = `${ratio}% completion ratio`;
    }
  }

  // --- Rendering Checklist tickets ---
  function renderTicketsList() {
    if (!ticketList) return;
    ticketList.innerHTML = '';

    if (tickets.length === 0) {
      ticketList.innerHTML = `
        <li class="ticket-empty">
          <p>All outlines compiled. Add a new draft schedule above.</p>
        </li>
      `;
      return;
    }

    tickets.forEach(t => {
      const li = document.createElement('li');
      li.className = `ticket-item ${t.completed ? 'completed' : ''}`;
      
      li.innerHTML = `
        <label class="ticket-item-label">
          <input type="checkbox" class="ticket-check" ${t.completed ? 'checked' : ''}>
          <span>${escapeHTML(t.text)}</span>
        </label>
        <button class="ticket-delete" aria-label="Delete ticket">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;

      // Checkbox event
      const checkbox = li.querySelector('.ticket-check');
      checkbox.addEventListener('change', () => {
        t.completed = checkbox.checked;
        saveTickets();
        updateStats();
        if (t.completed) {
          li.classList.add('completed');
        } else {
          li.classList.remove('completed');
        }
        showToast(t.completed ? 'Outline marked complete' : 'Outline marked incomplete');
      });

      // Delete event
      const deleteBtn = li.querySelector('.ticket-delete');
      deleteBtn.addEventListener('click', () => {
        tickets = tickets.filter(item => item.id !== t.id);
        saveTickets();
        updateStats();
        renderTicketsList();
        showToast('Draft outline removed');
      });

      ticketList.appendChild(li);
    });
  }

  // --- Event Listeners ---
  function setupEventListeners() {
    // Add ticket form
    if (ticketForm) {
      ticketForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = ticketInput.value.trim();
        if (!text) return;

        const newTicket = {
          id: 't-' + Date.now(),
          text: text,
          completed: false
        };

        tickets.push(newTicket);
        saveTickets();
        updateStats();
        renderTicketsList();
        
        ticketInput.value = '';
        showToast('New draft outline added');
      });
    }

    // Clear completed outlines
    if (clearTicketsBtn) {
      clearTicketsBtn.addEventListener('click', () => {
        const initialCount = tickets.length;
        tickets = tickets.filter(t => !t.completed);
        const removedCount = initialCount - tickets.length;
        
        saveTickets();
        updateStats();
        renderTicketsList();
        
        if (removedCount > 0) {
          showToast(`Purged ${removedCount} completed outlines`);
        } else {
          showToast('No completed outlines to clear');
        }
      });
    }
  }

  // --- Interactive Readership Trend SVG Chart ---
  function renderChart() {
    if (!chartViewport) return;
    chartViewport.innerHTML = '';

    // Mock data for the last 6 months
    const chartData = [
      { month: 'Jan', views: 1200 },
      { month: 'Feb', views: 2800 },
      { month: 'Mar', views: 1900 },
      { month: 'Apr', views: 3400 },
      { month: 'May', views: 2200 },
      { month: 'Jun', views: 4500 }
    ];

    const width = 800;
    const height = 200;
    const paddingLeft = 50;
    const paddingRight = 40;
    const paddingTop = 30;
    const paddingBottom = 30;

    const plotWidth = width - paddingLeft - paddingRight;
    const plotHeight = height - paddingTop - paddingBottom;
    const maxVal = 5000;

    // Map data values to SVG coordinate points
    const points = chartData.map((d, index) => {
      const x = paddingLeft + (index / (chartData.length - 1)) * plotWidth;
      const y = (height - paddingBottom) - (d.views / maxVal) * plotHeight;
      return { x, y, month: d.month, views: d.views };
    });

    // Create paths
    let linePathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Use smooth cubic bezier curve segment
      const cpX1 = points[i - 1].x + (points[i].x - points[i - 1].x) / 2;
      const cpY1 = points[i - 1].y;
      const cpX2 = points[i - 1].x + (points[i].x - points[i - 1].x) / 2;
      const cpY2 = points[i].y;
      linePathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
    }

    const fillPathD = `${linePathD} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;

    // Create horizontal grid lines & text
    let gridLinesHTML = '';
    const gridTicks = 5; // 0, 1000, 2000, 3000, 4000, 5000
    for (let i = 0; i <= gridTicks; i++) {
      const gridVal = (maxVal / gridTicks) * i;
      const y = (height - paddingBottom) - (gridVal / maxVal) * plotHeight;
      
      // Horizontal Line
      gridLinesHTML += `<line class="chart-grid-line" x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}"></line>`;
      
      // Y-axis label
      gridLinesHTML += `<text class="chart-axis-text" x="${paddingLeft - 10}" y="${y + 3}" text-anchor="end">${gridVal}</text>`;
    }

    // X-axis text label
    let xAxisHTML = '';
    points.forEach(pt => {
      xAxisHTML += `<text class="chart-axis-text" x="${pt.x}" y="${height - 10}" text-anchor="middle">${pt.month}</text>`;
    });

    // Render dots
    let dotsHTML = '';
    points.forEach((pt, index) => {
      dotsHTML += `
        <circle 
          class="chart-data-point" 
          cx="${pt.x}" 
          cy="${pt.y}" 
          r="4.5" 
          data-index="${index}" 
          data-month="${pt.month}" 
          data-views="${pt.views}"
        ></circle>
      `;
    });

    // Main SVG Elements
    const svgHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" style="width:100%; height:100%;">
        <defs>
          <linearGradient id="chartGlowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.3" />
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        
        <!-- Grid lines & labels -->
        <g>${gridLinesHTML}</g>
        <g>${xAxisHTML}</g>
        
        <!-- Gradient Area -->
        <path class="chart-fill-path" d="${fillPathD}"></path>
        
        <!-- Data Line -->
        <path class="chart-data-path" d="${linePathD}"></path>
        
        <!-- Dynamic point indicators -->
        <g>${dotsHTML}</g>
      </svg>
      <div id="chart-tooltip" class="glass-card" style="
        position: absolute;
        padding: 0.5rem 0.75rem;
        background: var(--bg-secondary);
        border: 1px solid var(--border-color);
        border-radius: var(--radius-sm);
        font-size: 0.78rem;
        font-weight: 600;
        pointer-events: none;
        opacity: 0;
        transform: translate(-50%, -100%) translateY(-10px);
        transition: opacity var(--transition-fast), transform var(--transition-fast);
        box-shadow: var(--shadow-md);
        z-index: 10;
        color: var(--text-primary);
      "></div>
    `;

    chartViewport.innerHTML = svgHTML;

    // Attach interaction events to dots
    const dots = chartViewport.querySelectorAll('.chart-data-point');
    const tooltip = chartViewport.querySelector('#chart-tooltip');

    dots.forEach(dot => {
      dot.addEventListener('mouseenter', (e) => {
        const month = dot.getAttribute('data-month');
        const views = parseInt(dot.getAttribute('data-views')).toLocaleString();
        
        tooltip.innerHTML = `
          <div style="color: var(--text-muted); font-size: 0.7rem; text-transform: uppercase;">${month} Readership</div>
          <div style="color: var(--primary); font-size: 0.9rem; font-weight: 800; font-family: var(--font-display);">${views} pageviews</div>
        `;
        
        // Compute tooltip coordinates within chart-viewport
        const rect = dot.getBoundingClientRect();
        const parentRect = chartViewport.getBoundingClientRect();
        
        const tooltipX = rect.left - parentRect.left + (rect.width / 2);
        const tooltipY = rect.top - parentRect.top;
        
        tooltip.style.left = `${tooltipX}px`;
        tooltip.style.top = `${tooltipY}px`;
        tooltip.style.opacity = '1';
        tooltip.style.transform = 'translate(-50%, -100%) translateY(-8px)';
        
        dot.style.r = '7';
      });

      dot.addEventListener('mouseleave', () => {
        tooltip.style.opacity = '0';
        tooltip.style.transform = 'translate(-50%, -100%) translateY(-10px)';
        dot.style.r = '4.5';
      });
    });
  }

  // --- Rendering Articles Logs Table ---
  function renderLogsTable() {
    if (!logsTbody) return;
    logsTbody.innerHTML = '';

    if (articles.length === 0) {
      logsTbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem 1rem;">
            No articles recorded in the publishing registry. Use the workspace composer to create post entries.
          </td>
        </tr>
      `;
      return;
    }

    articles.forEach(art => {
      const commentCount = art.comments ? art.comments.length : 0;
      const tr = document.createElement('tr');
      
      tr.innerHTML = `
        <td style="font-family: monospace; font-size: 0.82rem; color: var(--text-muted); font-weight: 600;">
          ${escapeHTML(art.id)}
        </td>
        <td>
          ${escapeHTML(art.date)}
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <span class="badge badge-primary" style="font-size: 0.7rem; padding: 0.15rem 0.4rem;">${escapeHTML(art.category)}</span>
            <span style="font-weight: 600; text-overflow: ellipsis; white-space: nowrap; overflow: hidden; max-width: 320px;">
              ${escapeHTML(art.title)}
            </span>
          </div>
        </td>
        <td style="font-weight: 700; color: var(--primary);">
          ${art.likes || 0}
        </td>
        <td style="font-weight: 500;">
          ${commentCount}
        </td>
      `;

      logsTbody.appendChild(tr);
    });
  }

  // --- Helper to escape HTML ---
  function escapeHTML(str) {
    if (!str) return '';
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

  // --- Helper toast notifications ---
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
    }, 3000);
  }

  init();
});
