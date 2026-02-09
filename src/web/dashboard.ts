export function dashboardHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>tsk — Dashboard</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #f8f9fa;
    --bg-card: #ffffff;
    --bg-panel: #ffffff;
    --bg-col: #f1f3f5;
    --border: #dee2e6;
    --text: #212529;
    --text-dim: #868e96;
    --text-muted: #adb5bd;
    --accent: #339af0;
    --shadow: rgba(0,0,0,0.06);
    --chip-bg: #e9ecef;
    --timeline-line: #dee2e6;
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #1a1b1e;
      --bg-card: #25262b;
      --bg-panel: #2c2e33;
      --bg-col: #1e1f23;
      --border: #373a40;
      --text: #c1c2c5;
      --text-dim: #909296;
      --text-muted: #5c5f66;
      --accent: #4dabf7;
      --shadow: rgba(0,0,0,0.2);
      --chip-bg: #373a40;
      --timeline-line: #373a40;
    }
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.5;
    overflow-x: hidden;
  }

  /* Header */
  .header {
    padding: 16px 24px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-card);
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .header h1 {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.3px;
  }
  .header .tsk-link {
    margin-left: auto;
    font-size: 12px;
    color: var(--text-muted);
    text-decoration: none;
    font-weight: 500;
  }
  .header .tsk-link:hover { color: var(--accent); }
  .header .refresh-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: #51cf66;
    opacity: 0.6;
  }

  /* Summary bar */
  .summary {
    padding: 12px 24px;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    border-bottom: 1px solid var(--border);
    background: var(--bg-card);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    background: var(--chip-bg);
    white-space: nowrap;
  }
  .chip .emoji { font-size: 13px; }
  .divider {
    width: 1px;
    height: 20px;
    background: var(--border);
    margin: 0 4px;
  }
  .chip-total {
    margin-left: auto;
    color: var(--text-dim);
    font-weight: 500;
  }

  /* Priority dots */
  .pdot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; }
  .pdot-p0 { background: #e03131; }
  .pdot-p1 { background: #f76707; }
  .pdot-p2 { background: #fcc419; }
  .pdot-p3 { background: #51cf66; }

  /* Kanban board */
  .board {
    display: flex;
    gap: 16px;
    padding: 20px 24px;
    overflow-x: auto;
    min-height: calc(100vh - 130px);
    align-items: flex-start;
  }
  .column {
    flex: 1 1 0;
    min-width: 240px;
    max-width: 360px;
    background: var(--bg-col);
    border-radius: 10px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .col-header {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 4px 8px;
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: var(--text-dim);
  }
  .col-count {
    background: var(--chip-bg);
    padding: 1px 7px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 600;
  }
  .col-empty {
    text-align: center;
    padding: 24px 8px;
    font-size: 13px;
    color: var(--text-muted);
  }

  /* Task card */
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px 12px;
    cursor: pointer;
    transition: box-shadow 0.15s, border-color 0.15s;
  }
  .card:hover {
    border-color: var(--accent);
    box-shadow: 0 2px 8px var(--shadow);
  }
  .card-id {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted);
    font-family: 'SF Mono', 'Fira Code', monospace;
  }
  .card-title {
    font-size: 14px;
    font-weight: 600;
    margin: 4px 0;
    line-height: 1.35;
  }
  .card-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    flex-wrap: wrap;
  }
  .tag {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--chip-bg);
    color: var(--text-dim);
    font-weight: 500;
  }
  .card-time {
    font-size: 11px;
    color: var(--text-muted);
    margin-left: auto;
  }

  /* Detail panel */
  .overlay {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.15);
    z-index: 90;
  }
  .overlay.open { display: block; }

  .panel {
    position: fixed;
    top: 0;
    right: -380px;
    width: 380px;
    height: 100vh;
    background: var(--bg-panel);
    border-left: 1px solid var(--border);
    z-index: 100;
    transition: right 0.2s ease;
    overflow-y: auto;
    box-shadow: -4px 0 16px var(--shadow);
  }
  .panel.open { right: 0; }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    background: var(--bg-panel);
    z-index: 1;
  }
  .panel-header h2 { font-size: 16px; font-weight: 700; }
  .close-btn {
    background: none;
    border: none;
    font-size: 20px;
    cursor: pointer;
    color: var(--text-dim);
    padding: 4px 8px;
    border-radius: 4px;
  }
  .close-btn:hover { background: var(--chip-bg); }

  .panel-body { padding: 16px 20px; }
  .panel-field {
    margin-bottom: 14px;
  }
  .panel-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: var(--text-muted);
    margin-bottom: 2px;
  }
  .panel-value {
    font-size: 14px;
  }
  .panel-tags { display: flex; gap: 4px; flex-wrap: wrap; }

  /* Activity timeline */
  .timeline-title {
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: var(--text-muted);
    margin: 20px 0 10px;
    padding-top: 14px;
    border-top: 1px solid var(--border);
  }
  .timeline {
    position: relative;
    padding-left: 20px;
  }
  .timeline::before {
    content: '';
    position: absolute;
    left: 5px;
    top: 4px;
    bottom: 4px;
    width: 2px;
    background: var(--timeline-line);
    border-radius: 1px;
  }
  .tl-entry {
    position: relative;
    margin-bottom: 14px;
  }
  .tl-entry::before {
    content: '';
    position: absolute;
    left: -19px;
    top: 6px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    border: 2px solid var(--bg-panel);
  }
  .tl-action {
    font-size: 13px;
    font-weight: 600;
  }
  .tl-detail {
    font-size: 12px;
    color: var(--text-dim);
    margin-top: 1px;
  }
  .tl-time {
    font-size: 11px;
    color: var(--text-muted);
  }

  /* Responsive stacking */
  @media (max-width: 768px) {
    .board {
      flex-direction: column;
      padding: 12px;
    }
    .column {
      max-width: 100%;
      min-width: 0;
    }
    .panel { width: 100%; right: -100%; }
  }
</style>
</head>
<body>

<div class="header">
  <h1 id="project-name"></h1>
  <a class="tsk-link" href="https://tsk.run?ref=dashboard_web" target="_blank">tsk.run</a>
  <div class="refresh-dot" title="Auto-refreshing every 5s"></div>
</div>

<div class="summary" id="summary"></div>
<div class="board" id="board"></div>

<div class="overlay" id="overlay"></div>
<div class="panel" id="panel">
  <div class="panel-header">
    <h2 id="panel-title"></h2>
    <button class="close-btn" id="close-btn">&times;</button>
  </div>
  <div class="panel-body" id="panel-body"></div>
</div>

<script>
(function() {
  const STATUS_EMOJI = {
    todo: '\\u{1F4CB}',
    in_progress: '\\u{1F527}',
    review: '\\u{1F440}',
    done: '\\u{2705}',
    archived: '\\u{1F4E6}'
  };
  const PRIORITY_COLORS = { p0: '#e03131', p1: '#f76707', p2: '#fcc419', p3: '#51cf66' };
  const PRIORITY_LABELS = { p0: 'Critical', p1: 'High', p2: 'Medium', p3: 'Low' };

  let allTasks = [];
  let config = {};

  function relativeTime(iso) {
    const ms = Date.now() - new Date(iso).getTime();
    const sec = Math.floor(ms / 1000);
    const min = Math.floor(sec / 60);
    const hr = Math.floor(min / 60);
    const day = Math.floor(hr / 24);
    if (sec < 60) return 'just now';
    if (min < 60) return min + 'm ago';
    if (hr < 24) return hr + 'h ago';
    if (day < 30) return day + 'd ago';
    return new Date(iso).toLocaleDateString();
  }

  function esc(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function statusEmoji(s) {
    return STATUS_EMOJI[s] || '\\u{1F4CC}';
  }

  function render(data) {
    config = data.config;
    allTasks = data.tasks;
    const prefix = config.prefix || 'TSK';
    document.getElementById('project-name').textContent = data.projectName || prefix;

    // Build summary
    const statuses = config.statuses || [];
    const summaryEl = document.getElementById('summary');
    let summaryHtml = '';

    // Status chips
    for (const s of statuses) {
      const count = allTasks.filter(t => t.status === s.name).length;
      summaryHtml += '<span class="chip"><span class="emoji">' + statusEmoji(s.name) + '</span>' + esc(s.label) + ': ' + count + '</span>';
    }

    summaryHtml += '<span class="divider"></span>';

    // Priority breakdown
    for (const p of ['p0','p1','p2','p3']) {
      const count = allTasks.filter(t => t.priority === p).length;
      if (count > 0) {
        summaryHtml += '<span class="chip"><span class="pdot pdot-' + p + '"></span>' + PRIORITY_LABELS[p] + ': ' + count + '</span>';
      }
    }

    summaryHtml += '<span class="chip chip-total">' + allTasks.length + ' task' + (allTasks.length !== 1 ? 's' : '') + '</span>';
    summaryEl.innerHTML = summaryHtml;

    // Build kanban board
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';

    for (const s of statuses) {
      const tasks = allTasks.filter(t => t.status === s.name);
      const col = document.createElement('div');
      col.className = 'column';

      let headerHtml = '<div class="col-header"><span>' + statusEmoji(s.name) + '</span><span>' + esc(s.label) + '</span><span class="col-count">' + tasks.length + '</span></div>';
      col.innerHTML = headerHtml;

      if (tasks.length === 0) {
        col.innerHTML += '<div class="col-empty">No tasks</div>';
      } else {
        for (const t of tasks) {
          const card = document.createElement('div');
          card.className = 'card';
          card.dataset.id = t.id;

          let cardHtml = '<div class="card-id">' + esc(prefix + '-' + t.id) + '</div>';
          cardHtml += '<div class="card-title">' + esc(t.title) + '</div>';
          cardHtml += '<div class="card-meta">';
          cardHtml += '<span class="pdot pdot-' + t.priority + '" title="' + esc(PRIORITY_LABELS[t.priority] || t.priority) + '"></span>';
          if (t.tags && t.tags.length) {
            for (const tag of t.tags) {
              cardHtml += '<span class="tag">' + esc(tag) + '</span>';
            }
          }
          cardHtml += '<span class="card-time">' + relativeTime(t.updated) + '</span>';
          cardHtml += '</div>';

          card.innerHTML = cardHtml;
          card.addEventListener('click', function() { openPanel(t); });
          col.appendChild(card);
        }
      }

      boardEl.appendChild(col);
    }
  }

  function openPanel(task) {
    const prefix = config.prefix || 'TSK';
    document.getElementById('panel-title').textContent = prefix + '-' + task.id;

    let html = '';
    html += field('Title', esc(task.title));
    html += field('Status', statusEmoji(task.status) + ' ' + esc(statusLabel(task.status)));
    html += field('Priority', '<span class="pdot pdot-' + task.priority + '" style="vertical-align:middle"></span> ' + esc(PRIORITY_LABELS[task.priority] || task.priority));

    if (task.tags && task.tags.length) {
      html += '<div class="panel-field"><div class="panel-label">Tags</div><div class="panel-tags">' +
        task.tags.map(function(t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') +
        '</div></div>';
    }

    if (task.parent) {
      html += field('Parent', esc(prefix + '-' + task.parent));
    }

    html += field('Created', esc(new Date(task.created).toLocaleString()));
    html += field('Updated', esc(relativeTime(task.updated)));
    html += field('By', esc(task.by || '—'));

    // Activity timeline
    if (task.activity && task.activity.length) {
      html += '<div class="timeline-title">Activity</div>';
      html += '<div class="timeline">';
      for (let i = task.activity.length - 1; i >= 0; i--) {
        const a = task.activity[i];
        html += '<div class="tl-entry">';
        html += '<div class="tl-action">' + esc(a.action) + '</div>';
        if (a.detail) html += '<div class="tl-detail">' + esc(a.detail) + '</div>';
        html += '<div class="tl-time">' + esc(relativeTime(a.timestamp)) + (a.by ? ' &middot; ' + esc(a.by) : '') + '</div>';
        html += '</div>';
      }
      html += '</div>';
    }

    document.getElementById('panel-body').innerHTML = html;
    document.getElementById('panel').classList.add('open');
    document.getElementById('overlay').classList.add('open');
  }

  function closePanel() {
    document.getElementById('panel').classList.remove('open');
    document.getElementById('overlay').classList.remove('open');
  }

  function field(label, value) {
    return '<div class="panel-field"><div class="panel-label">' + label + '</div><div class="panel-value">' + value + '</div></div>';
  }

  function statusLabel(name) {
    const s = (config.statuses || []).find(function(x) { return x.name === name; });
    return s ? s.label : name;
  }

  // Events
  document.getElementById('close-btn').addEventListener('click', closePanel);
  document.getElementById('overlay').addEventListener('click', closePanel);
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closePanel(); });

  // Fetch + poll
  function load() {
    fetch('/api/data')
      .then(function(r) { return r.json(); })
      .then(render)
      .catch(function(e) { console.error('tsk fetch error:', e); });
  }

  load();
  setInterval(load, 5000);
})();
</script>
</body>
</html>`;
}
