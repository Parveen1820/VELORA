
// ==========================================
// VELORA - Main Application
// Vanilla JavaScript Dashboard
// ==========================================

// The frontend and backend are served from the same origin.
const API = `${window.location.origin}/api`;

let currentSection = 'overview';
let currentFolderId = null;

// ==========================================
// VELORA PREFERENCES
// ==========================================

const VELORA_PREFERENCES_KEY = 'veloraPreferences';

const DEFAULT_PREFERENCES = {
  theme: 'light',
  font: 'DM Sans'
};

function getPreferences() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(VELORA_PREFERENCES_KEY) || '{}'
    );

    return {
      ...DEFAULT_PREFERENCES,
      ...saved
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function savePreferences(preferences) {
  localStorage.setItem(
    VELORA_PREFERENCES_KEY,
    JSON.stringify(preferences)
  );
}

function applyPreferences() {
  const preferences = getPreferences();

  document.documentElement.dataset.veloraTheme =
    preferences.theme;

  document.documentElement.style.setProperty(
    '--velora-font',
    `"${preferences.font}", sans-serif`
  );

  document.body.style.fontFamily =
    `"${preferences.font}", sans-serif`;

  applyThemeStyles();
}

function applyThemeStyles() {
  let style = document.getElementById('veloraThemeStyles');

  if (!style) {
    style = document.createElement('style');
    style.id = 'veloraThemeStyles';
    document.head.appendChild(style);
  }

  style.textContent = `
    body {
      font-family: var(--velora-font, "DM Sans", sans-serif);
      transition: background-color .25s ease, color .25s ease;
    }

    body.velora-dark {
      background: #17141d !important;
      color: #f4edf8 !important;
    }

    body.velora-dark .dashboard-shell,
    body.velora-dark .main-area,
    body.velora-dark .main-content {
      background: #17141d !important;
      color: #f4edf8 !important;
    }

    body.velora-dark .sidebar {
      background: #211c29 !important;
      color: #f4edf8 !important;
      border-color: #3a3042 !important;
    }

    body.velora-dark .topbar {
      background: #211c29 !important;
      color: #f4edf8 !important;
      border-color: #3a3042 !important;
    }

    body.velora-dark .card,
    body.velora-dark .section,
    body.velora-dark .velora-folder-card,
    body.velora-dark .folder-files-section,
    body.velora-dark .upload-page,
    body.velora-dark .library-page,
    body.velora-dark .analytics-card,
    body.velora-dark .activity-card,
    body.velora-dark .settings-card,
    body.velora-dark .insight-card,
    body.velora-dark .chart-card {
      background: #27212f !important;
      color: #f4edf8 !important;
      border-color: #403548 !important;
    }

    body.velora-dark h1,
    body.velora-dark h2,
    body.velora-dark h3,
    body.velora-dark h4,
    body.velora-dark p,
    body.velora-dark span,
    body.velora-dark label,
    body.velora-dark td,
    body.velora-dark th {
      color: inherit;
    }

    body.velora-dark input,
    body.velora-dark select,
    body.velora-dark textarea {
      background: #302939 !important;
      color: #f4edf8 !important;
      border-color: #51445b !important;
    }

    body.velora-dark .table th {
      background: #302939 !important;
    }

    body.velora-dark .table td,
    body.velora-dark .table th {
      border-color: #403548 !important;
    }

    body.velora-dark .folder-breadcrumb,
    body.velora-dark .folder-toolbar,
    body.velora-dark .folder-file-item {
      background: #27212f !important;
      color: #f4edf8 !important;
      border-color: #403548 !important;
    }

    body.velora-dark .folder-context-menu {
      background: #302939 !important;
      border-color: #51445b !important;
    }

    body.velora-dark .folder-context-menu button {
      color: #f4edf8 !important;
    }

    body.velora-dark .subtitle,
    body.velora-dark .folder-card-meta,
    body.velora-dark .folder-page-heading p {
      color: #c2b5ca !important;
    }

    body.velora-dark .activity-timeline::before {
      background: #51445b;
    }

    body.velora-dark .settings-option {
      background: #302939 !important;
      border-color: #51445b !important;
    }

    body.velora-dark .settings-option p,
    body.velora-dark .settings-option small {
      color: #c2b5ca !important;
    }

    .velora-preference-preview {
      font-family: var(--velora-font, "DM Sans", sans-serif);
    }

    .velora-theme-choice.active,
    .velora-font-choice.active {
      outline: 2px solid #9a77c8;
      outline-offset: 2px;
    }

    .velora-progress-track {
      width: 100%;
      height: 9px;
      background: #eee8f1;
      border-radius: 20px;
      overflow: hidden;
    }

    .velora-progress-fill {
      height: 100%;
      border-radius: 20px;
      background: linear-gradient(90deg, #b99ad9, #8061a6);
      transition: width .4s ease;
    }

    body.velora-dark .velora-progress-track {
      background: #494052;
    }

    .velora-settings-button {
      border: 1px solid #e4d9ed;
      background: #fff;
      color: #57436c;
      border-radius: 12px;
      padding: 11px 17px;
      cursor: pointer;
      font: inherit;
      transition: .2s ease;
    }

    .velora-settings-button:hover {
      border-color: #a98bc9;
      transform: translateY(-1px);
    }

    body.velora-dark .velora-settings-button {
      background: #302939;
      color: #f4edf8;
      border-color: #51445b;
    }

    .velora-theme-choice,
    .velora-font-choice {
      cursor: pointer;
      border: 1px solid #e4d9ed;
      border-radius: 13px;
      background: #fff;
      color: #57436c;
      padding: 13px 16px;
      font: inherit;
      transition: .2s ease;
    }

    body.velora-dark .velora-theme-choice,
    body.velora-dark .velora-font-choice {
      background: #302939;
      color: #f4edf8;
      border-color: #51445b;
    }

    .velora-theme-choice:hover,
    .velora-font-choice:hover {
      border-color: #a98bc9;
    }

    .velora-stat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 16px;
      margin: 22px 0;
    }

    .analytics-card {
      padding: 21px;
      border-radius: 17px;
      background: #fff;
      border: 1px solid #eee7f1;
      box-shadow: 0 5px 20px rgba(80, 54, 94, .045);
    }

    .analytics-card .metric-label {
      font-size: 13px;
      color: #81768a;
      margin-bottom: 9px;
    }

    .analytics-card .metric-value {
      font-size: 27px;
      font-weight: 700;
      color: #604575;
      margin: 0;
    }

    .analytics-card .metric-note {
      font-size: 12px;
      color: #92879a;
      margin-top: 7px;
    }

    .analytics-layout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 18px;
      margin-top: 20px;
    }

    .chart-card {
      background: #fff;
      border: 1px solid #eee7f1;
      border-radius: 17px;
      padding: 21px;
      min-width: 0;
    }

    .chart-card h3 {
      margin-top: 0;
    }

    .analytics-bar-row {
      display: grid;
      grid-template-columns: minmax(75px, 1fr) 2fr 35px;
      gap: 10px;
      align-items: center;
      margin: 16px 0;
      font-size: 13px;
    }

    .analytics-bar {
      height: 9px;
      background: #eee8f1;
      border-radius: 20px;
      overflow: hidden;
    }

    .analytics-bar > span {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, #c4a8df, #8966ac);
      border-radius: 20px;
    }

    body.velora-dark .analytics-bar {
      background: #494052;
    }

    .activity-timeline {
      position: relative;
      margin: 25px 0 0 8px;
      padding-left: 27px;
    }

    .activity-timeline::before {
      content: "";
      position: absolute;
      left: 7px;
      top: 8px;
      bottom: 8px;
      width: 2px;
      background: #e8dced;
    }

    .activity-entry {
      position: relative;
      padding: 0 0 25px 8px;
    }

    .activity-dot {
      position: absolute;
      left: -26px;
      top: 4px;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      background: #b69acb;
      border: 3px solid #f4edf8;
      box-sizing: content-box;
    }

    .activity-entry h4 {
      margin: 0 0 5px;
      font-size: 15px;
    }

    .activity-entry p {
      margin: 0;
      color: #82778b;
      font-size: 13px;
    }

    .activity-entry time {
      display: block;
      margin-top: 7px;
      font-size: 11px;
      color: #9b90a3;
    }

    .settings-card {
      background: #fff;
      border: 1px solid #eee7f1;
      border-radius: 18px;
      padding: 23px;
      margin: 18px 0;
    }

    .settings-card h3 {
      margin-top: 0;
    }

    .settings-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      padding: 16px;
      margin-top: 12px;
      background: #fcfaff;
      border: 1px solid #eee7f1;
      border-radius: 13px;
      flex-wrap: wrap;
    }

    .settings-option p {
      margin: 0 0 4px;
      font-weight: 600;
    }

    .settings-option small {
      color: #8b8093;
    }

    .settings-select {
      min-width: 180px;
      max-width: 100%;
      padding: 11px 13px;
      border-radius: 10px;
      border: 1px solid #e4d9ed;
      font: inherit;
    }

    .settings-preview {
      padding: 22px;
      margin-top: 18px;
      border-radius: 15px;
      background: #f7f1fa;
      color: #57436c;
      border: 1px solid #eadff0;
    }

    body.velora-dark .settings-preview {
      background: #302939;
      color: #f4edf8;
      border-color: #51445b;
    }

    .settings-preview h4 {
      margin: 0 0 8px;
      font-size: 20px;
    }

    .settings-preview p {
      margin: 0;
      line-height: 1.6;
    }

    .empty-state {
      padding: 35px 20px;
      text-align: center;
      color: #8b8093;
      border: 1px dashed #dfd3e6;
      border-radius: 15px;
      background: rgba(255,255,255,.4);
    }

    body.velora-dark .empty-state {
      border-color: #51445b;
      background: #27212f;
      color: #c2b5ca;
    }

    @media (max-width: 650px) {
      .settings-option {
        align-items: flex-start;
        flex-direction: column;
      }

      .settings-select {
        width: 100%;
      }
    }
  `;

  document.body.classList.toggle(
    'velora-dark',
    getPreferences().theme === 'dark'
  );
}

// ==========================================
// AUTHENTICATION
// ==========================================

function setToken(token) {
  localStorage.setItem('veloraToken', token);
}

function getToken() {
  return localStorage.getItem('veloraToken');
}

function clearToken() {
  localStorage.removeItem('veloraToken');
}

function logout() {
  clearToken();
  currentFolderId = null;
  showLogin();
}

// ==========================================
// API HELPER
// ==========================================

async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (response.status === 401 && path !== '/auth/login') {
    logout();
    throw new Error('Your session has expired. Please log in again.');
  }

  if (!response.ok) {
    throw new Error(
      typeof data === 'object' && data?.message
        ? data.message
        : `Request failed (${response.status})`
    );
  }

  return data;
}

// ==========================================
// SMALL UI HELPERS
// ==========================================

function element(tag, text, className) {
  const node = document.createElement(tag);

  if (text !== undefined && text !== null) {
    node.textContent = text;
  }

  if (className) {
    node.className = className;
  }

  return node;
}

function formatDate(value) {
  if (!value) return 'N/A';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 'N/A'
    : date.toLocaleDateString();
}

function formatDateTime(value) {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleString();
}

function formatMoney(value) {
  return `$${(Number(value) || 0).toFixed(2)}`;
}

function showMessage(container, message, className = '') {
  if (!container) return;

  container.replaceChildren(
    element('p', message, className)
  );
}

function createEmptyState(message) {
  const state = element('div', null, 'empty-state');
  state.textContent = message;
  return state;
}

function safeNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

// ==========================================
// LOGIN
// ==========================================

function showLogin() {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    <div class="login-container">
      <h2>VELORA Login</h2>

      <form id="loginForm">
        <label>
          Email:
          <input
            type="email"
            name="email"
            required
            autocomplete="username"
          >
        </label>

        <br><br>

        <label>
          Password:
          <input
            type="password"
            name="password"
            required
            autocomplete="current-password"
          >
        </label>

        <br><br>

        <button type="submit" id="loginButton">Login</button>
      </form>

      <div
        id="loginError"
        role="alert"
        style="color:red;margin-top:10px;"
      ></div>
    </div>
  `;

  const form = document.getElementById('loginForm');

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const button = document.getElementById('loginButton');
    const error = document.getElementById('loginError');

    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;

    button.disabled = true;
    button.textContent = 'Logging in...';
    error.textContent = '';

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (!data.token) {
        throw new Error('Authentication token was not returned.');
      }

      setToken(data.token);
      renderDashboard();

    } catch (err) {
      error.textContent = err.message;

    } finally {
      button.disabled = false;
      button.textContent = 'Login';
    }
  });
}

// ==========================================
// DASHBOARD LAYOUT
// ==========================================

function renderDashboard() {
  const app = document.getElementById('app');
  if (!app) return;

  applyPreferences();

  app.innerHTML = `
    <div class="dashboard-shell">

      <aside class="sidebar">

        <div class="brand">VELORA</div>

        <nav class="nav">
          <a href="#" data-section="overview" class="active">Overview</a>
          <a href="#" data-section="library">My Library</a>
          <a href="#" data-section="folders">Folders</a>
          <a href="#" data-section="all-files">All Files</a>
          <a href="#" data-section="upload">Upload Resources</a>
          <a href="#" data-section="users">Users</a>
          <a href="#" data-section="purchases">Purchases</a>
          <a href="#" data-section="analytics">Analytics</a>
          <a href="#" data-section="activity">Activity Log</a>
          <a href="#" data-section="settings">Settings</a>
        </nav>

        <button id="logoutBtn" class="logout">Logout</button>

      </aside>

      <div class="main-area">

        <header class="topbar">
          <div class="breadcrumbs" id="breadcrumb"></div>

          <input
            type="search"
            placeholder="Search..."
            class="search"
            id="searchInput"
          />

          <div class="notifications" aria-label="Notifications">🔔</div>

          <div class="profile" id="profileInfo">Admin</div>
        </header>

        <main class="main-content" id="mainContent"></main>

      </div>
    </div>
  `;

  document.getElementById('logoutBtn')
    .addEventListener('click', logout);

  document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();

      document.querySelectorAll('.nav a')
        .forEach(item => item.classList.remove('active'));

      link.classList.add('active');

      currentFolderId = null;

      switchSection(link.dataset.section);
    });
  });

  switchSection('overview');
}

// ==========================================
// SECTION NAVIGATION
// ==========================================

function switchSection(section, folderId = null) {
  currentSection = section;

  const main = document.querySelector('.main-content');
  if (!main) return;

  main.replaceChildren();

  switch (section) {

    case 'overview':
      renderOverview();
      break;

    case 'library':
      renderLibrary();
      break;

    case 'folders':
      renderFolderView(folderId);
      break;

    case 'all-files':
      renderLibrary();
      break;

    case 'upload':
      renderUploadPanel();
      break;

    case 'users':
      renderUsers();
      break;

    case 'purchases':
      renderPurchases();
      break;

    case 'analytics':
      renderAnalytics();
      break;

    case 'activity':
      renderActivity();
      break;

    case 'settings':
      renderSettings();
      break;

    default:
      renderOverview();
  }
}

// ==========================================
// OVERVIEW
// ==========================================

function renderOverview() {
  const main = document.getElementById('mainContent');
  if (!main) return;

  main.innerHTML = `
    <section class="overview">

      <h2 class="greeting" id="welcomeMsg">Welcome, Admin</h2>

      <p class="subtitle">
        Here’s a quick look at your library.
      </p>

      <section class="stats" id="statsSection">

        <div class="card">
          <h3 id="totalUsers">0</h3>
          <p>Total Users</p>
        </div>

        <div class="card">
          <h3 id="totalResources">0</h3>
          <p>Resources</p>
        </div>

        <div class="card">
          <h3 id="totalPurchases">0</h3>
          <p>Purchases</p>
        </div>

        <div class="card">
          <h3 id="totalRevenue">$0.00</h3>
          <p>Revenue</p>
        </div>

      </section>

      <section class="section">

        <h2>Recent Uploads</h2>

        <table class="table" id="uploadsTable">

          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Uploaded</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody></tbody>

        </table>

        <button id="uploadBtn" class="actionBtn">
          Upload File
        </button>

      </section>

      <section class="section">

        <h2>Folders</h2>

        <div id="folderTree"></div>

        <button id="createFolderBtn" class="actionBtn">
          Create Folder
        </button>

      </section>

      <section class="section">

        <h2>Recent Activity</h2>

        <ul id="activityList"></ul>

      </section>

    </section>
  `;

  document.getElementById('uploadBtn')
    .addEventListener('click', () => openUploadDialog(null));

  document.getElementById('createFolderBtn')
    .addEventListener('click', openCreateFolderDialog);

  initDashboardData();
}

// ==========================================
// LIBRARY
// ==========================================

function renderLibrary() {
  const main = document.querySelector('.main-content');
  if (!main) return;

  main.innerHTML = `
    <section class="library-page">

      <h2>My Library</h2>

      <p>Your collection of digital resources.</p>

      <button id="libraryUploadBtn" class="actionBtn">
        Upload Resource
      </button>

      <div id="libraryContent">
        <p>Loading resources...</p>
      </div>

    </section>
  `;

  document.getElementById('libraryUploadBtn')
    .addEventListener('click', () => openUploadDialog(null));

  loadLibrary();
}

async function loadLibrary() {
  const container = document.getElementById('libraryContent');
  if (!container) return;

  try {
    const files = await apiRequest('/files');

    if (!Array.isArray(files) || files.length === 0) {
      showMessage(container, 'No resources found.');
      return;
    }

    renderFileTable(container, files);

  } catch (err) {
    showMessage(container, err.message);
  }
}

function renderFileTable(container, files) {
  const table = element('table', null, 'table');

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');

  ['Name', 'Type', 'Uploaded', 'Status', 'Actions']
    .forEach(label => {
      headRow.appendChild(element('th', label));
    });

  thead.appendChild(headRow);

  const tbody = document.createElement('tbody');

  files.forEach(file => {
    const row = document.createElement('tr');

    row.appendChild(
      element('td', file.originalName || file.name || 'Untitled')
    );

    row.appendChild(element('td', file.mime || 'File'));
    row.appendChild(element('td', formatDate(file.created)));
    row.appendChild(
      element('td', file.isPublished ? 'Published' : 'Draft')
    );

    const actionCell = document.createElement('td');

    const downloadButton = element('button', 'Download');
    downloadButton.addEventListener('click', () => downloadFile(file));

    const deleteButton = element('button', 'Delete');
    deleteButton.addEventListener('click', () => deleteFile(file));

    actionCell.append(downloadButton, deleteButton);
    row.appendChild(actionCell);

    tbody.appendChild(row);
  });

  table.append(thead, tbody);
  container.replaceChildren(table);
}

// ==========================================
// FOLDERS — VELORA SIGNATURE EXPLORER
// ==========================================

function renderFolderView(folderId = null) {
  currentFolderId = folderId;

  const main = document.querySelector('.main-content');
  if (!main) return;

  main.innerHTML = `
    <section class="velora-folder-explorer">

      <div class="folder-page-heading">

        <div>
          <span class="folder-eyebrow">YOUR PERSONAL SPACE</span>

          <h2>
            My Folders
            <span class="folder-heading-sparkle">✧</span>
          </h2>

          <p>Every little thing, beautifully organized.</p>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">

          <button id="folderUploadBtn" class="actionBtn">
            ↑ Upload to this folder
          </button>

          <button id="createFolderBtn" class="folder-create-btn">
            <span>＋</span>
            Create folder
          </button>

        </div>

      </div>

      <div class="folder-toolbar">

        <div id="folderBreadcrumb" class="folder-breadcrumb">
          <span>My Library</span>
        </div>

        <span id="folderCount" class="folder-count"></span>

      </div>

      <div id="folderTree" class="velora-folder-grid">

        <div class="folder-loading">
          <span>✧</span>
          <p>Arranging your little spaces...</p>
        </div>

      </div>

    </section>
  `;

  document.getElementById('createFolderBtn')
    .addEventListener('click', openCreateFolderDialog);

  document.getElementById('folderUploadBtn')
    .addEventListener('click', () => {
      if (!currentFolderId) {
        alert('Please open a folder first, or choose a destination from Upload Resources.');
        return;
      }

      openUploadDialog(currentFolderId);
    });

  loadFolderTree();
}

// ==========================================
// LOAD AND DISPLAY FOLDERS
// ==========================================

async function loadFolderTree() {
  const container = document.getElementById('folderTree');
  if (!container) return;

  try {
    const folders = await apiRequest('/folders');

    if (!Array.isArray(folders)) {
      throw new Error('Unable to load folders.');
    }

    const folderMap = new Map(
      folders.map(folder => [String(folder.id), folder])
    );

    const currentFolder = currentFolderId
      ? folderMap.get(String(currentFolderId))
      : null;

    const breadcrumb = document.getElementById('folderBreadcrumb');

    if (breadcrumb) {
      breadcrumb.replaceChildren();

      const homeButton = element('button', 'My Library');
      homeButton.className = 'breadcrumb-link';

      homeButton.addEventListener('click', () => {
        renderFolderView(null);
      });

      breadcrumb.appendChild(homeButton);

      const ancestors = [];
      let parent = currentFolder;

      while (parent) {
        ancestors.unshift(parent);

        parent = parent.parentId
          ? folderMap.get(String(parent.parentId))
          : null;
      }

      ancestors.forEach((folder, index) => {
        breadcrumb.appendChild(element('span', '/'));

        const crumb = element('button', folder.name);
        crumb.className = 'breadcrumb-link';

        crumb.addEventListener('click', () => {
          renderFolderView(folder.id);
        });

        if (index === ancestors.length - 1) {
          crumb.classList.add('current');
        }

        breadcrumb.appendChild(crumb);
      });
    }

    const visibleFolders = folders.filter(folder =>
      String(folder.parentId || '') === String(currentFolderId || '')
    );

    const folderCount = document.getElementById('folderCount');

    if (folderCount) {
      folderCount.textContent =
        `${visibleFolders.length} ${visibleFolders.length === 1 ? 'folder' : 'folders'}`;
    }

    container.replaceChildren();

    if (currentFolder) {
      const backCard = document.createElement('button');
      backCard.className = 'folder-back-card';

      backCard.innerHTML = `
        <span class="folder-back-icon">↖</span>
        <span>Back to parent</span>
      `;

      backCard.addEventListener('click', () => {
        renderFolderView(currentFolder.parentId || null);
      });

      container.appendChild(backCard);
    }

    if (!visibleFolders.length) {
      const empty = document.createElement('div');

      empty.className = 'folder-empty-state';

      empty.innerHTML = `
        <div class="empty-folder-art">✧</div>

        <h3>
          This space is waiting for something lovely.
        </h3>

        <p>
          Create your first folder to start organizing your library.
        </p>

        <button class="folder-create-btn">
          ＋ Create your first folder
        </button>
      `;

      empty.querySelector('button')
        .addEventListener('click', openCreateFolderDialog);

      container.appendChild(empty);

      if (currentFolderId) {
        await loadLibraryForFolder(currentFolderId);
      }

      return;
    }

    const pastelColors = [
      '#F4DCE7',
      '#E9E0F5',
      '#DCECE2',
      '#F8EDCF',
      '#E5EAF7',
      '#F5E4D8'
    ];

    visibleFolders.forEach((folder, index) => {

      const childCount = folders.filter(child =>
        String(child.parentId || '') === String(folder.id)
      ).length;

      const card = document.createElement('article');
      card.className = 'velora-folder-card';

      const folderColor =
        folder.color || pastelColors[index % pastelColors.length];

      card.innerHTML = `
        <div class="folder-card-top">

          <span
            class="folder-card-icon"
            style="background:${folderColor}"
          >
            <svg viewBox="0 0 64 52" aria-hidden="true">
              <path
                d="M5 12a6 6 0 0 1 6-6h16l7 8h19a6 6 0 0 1 6 6v25a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z"
                fill="currentColor"
                opacity=".65"
              />

              <path
                d="M5 19a6 6 0 0 1 6-6h42a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z"
                fill="currentColor"
              />
            </svg>
          </span>

          <button
            class="folder-menu-trigger"
            aria-label="Folder actions"
            title="Folder actions"
          >
            ···
          </button>

        </div>

        <div class="folder-card-info">

          <h3 class="folder-card-name"></h3>

          <p class="folder-card-meta">
            ${childCount}
            ${childCount === 1 ? 'subfolder' : 'subfolders'}
          </p>

        </div>

        <div class="folder-card-actions">

          <button class="folder-open-btn">
            Open folder <span>↗</span>
          </button>

        </div>

        <div class="folder-context-menu" hidden>

          <button class="folder-rename-action">
            ✎ Rename
          </button>

          <button class="folder-delete-action">
            ⌫ Delete
          </button>

        </div>
      `;

      card.querySelector('.folder-card-name').textContent =
        folder.name;

      card.querySelector('.folder-open-btn')
        .addEventListener('click', () => {
          renderFolderView(folder.id);
        });

      card.querySelector('.folder-menu-trigger')
        .addEventListener('click', event => {
          event.stopPropagation();

          const menu = card.querySelector('.folder-context-menu');
          menu.hidden = !menu.hidden;
        });

      card.querySelector('.folder-rename-action')
        .addEventListener('click', () => {
          renameFolder(folder);
        });

      card.querySelector('.folder-delete-action')
        .addEventListener('click', () => {
          deleteFolder(folder);
        });

      container.appendChild(card);
    });

    if (currentFolderId) {
      await loadLibraryForFolder(currentFolderId);
    }

  } catch (err) {
    console.error('Folder loading error:', err);

    container.innerHTML = `
      <div class="folder-error-state">

        <span>✧</span>

        <h3>We couldn't open this space.</h3>

        <p></p>

        <button class="actionBtn">Try again</button>

      </div>
    `;

    container.querySelector('p').textContent = err.message;

    container.querySelector('button')
      .addEventListener('click', loadFolderTree);
  }
}

// ==========================================
// FILES INSIDE A FOLDER
// ==========================================

async function loadLibraryForFolder(folderId) {
  const folderGrid = document.getElementById('folderTree');

  if (!folderGrid) return;

  let fileContainer = document.getElementById('folderFilesContent');

  if (!fileContainer) {
    fileContainer = document.createElement('section');
    fileContainer.id = 'folderFilesContent';
    fileContainer.className = 'folder-files-section';

    folderGrid.insertAdjacentElement('afterend', fileContainer);
  }

  fileContainer.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;">

      <div>
        <h3 style="margin:0 0 6px;">Files in this folder</h3>
        <p style="margin:0;">Your resources, all in one place.</p>
      </div>

      <button id="folderFilesUploadBtn" class="actionBtn">
        ↑ Upload to this folder
      </button>

    </div>

    <p>Loading your files...</p>
  `;

  document.getElementById('folderFilesUploadBtn')
    .addEventListener('click', () => openUploadDialog(folderId));

  try {
    const files = await apiRequest(
      `/files?folderId=${encodeURIComponent(folderId)}`
    );

    if (!Array.isArray(files) || !files.length) {
      fileContainer.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">

          <div>
            <h3>Files in this folder</h3>
            <p>This folder is waiting for its first file.</p>
          </div>

          <button id="folderFilesUploadBtn" class="actionBtn">
            ↑ Upload your first file
          </button>

        </div>
      `;

      document.getElementById('folderFilesUploadBtn')
        .addEventListener('click', () => openUploadDialog(folderId));

      return;
    }

    const list = document.createElement('div');
    list.className = 'folder-file-list';

    files.forEach(file => {
      const item = document.createElement('div');
      item.className = 'folder-file-item';

      const details = document.createElement('div');
      details.className = 'folder-file-details';

      const name = element(
        'strong',
        file.originalName || file.name || 'Untitled'
      );

      const type = element(
        'span',
        file.mime || 'File'
      );

      details.append(name, type);

      const actions = document.createElement('div');

      const downloadButton = element('button', 'Download');
      downloadButton.addEventListener('click', () => downloadFile(file));

      const deleteButton = element('button', 'Delete');
      deleteButton.addEventListener('click', () => deleteFile(file));

      actions.append(downloadButton, deleteButton);

      item.append(details, actions);
      list.appendChild(item);
    });

    fileContainer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;">

        <div>
          <h3 style="margin:0 0 6px;">Files in this folder</h3>
          <p style="margin:0;">${files.length} ${files.length === 1 ? 'file' : 'files'} stored here.</p>
        </div>

        <button id="folderFilesUploadBtn" class="actionBtn">
          ↑ Upload another file
        </button>

      </div>
    `;

    document.getElementById('folderFilesUploadBtn')
      .addEventListener('click', () => openUploadDialog(folderId));

    fileContainer.appendChild(list);

  } catch (err) {
    showMessage(fileContainer, err.message);
  }
}

// ==========================================
// CREATE FOLDER
// ==========================================

async function openCreateFolderDialog() {
  const name = prompt('What would you like to name your folder?');

  if (!name || !name.trim()) return;

  try {
    await apiRequest('/folders', {
      method: 'POST',

      body: JSON.stringify({
        name: name.trim(),
        description: '',
        color: '#D4EBDD',
        icon: 'folder',
        parentId: currentFolderId
      })
    });

    await loadFolderTree();

  } catch (err) {
    alert(err.message);
  }
}

// ==========================================
// RENAME FOLDER
// ==========================================

async function renameFolder(folder) {
  const name = prompt(
    'Give this folder a new name:',
    folder.name
  );

  if (!name || !name.trim()) return;

  try {
    await apiRequest(
      `/folders/${encodeURIComponent(folder.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim()
        })
      }
    );

    await loadFolderTree();

  } catch (err) {
    alert(err.message);
  }
}

// ==========================================
// DELETE FOLDER
// ==========================================

async function deleteFolder(folder) {
  const confirmed = confirm(
    `Are you sure you want to delete "${folder.name}"?`
  );

  if (!confirmed) return;

  try {
    await apiRequest(
      `/folders/${encodeURIComponent(folder.id)}`,
      {
        method: 'DELETE'
      }
    );

    await loadFolderTree();

  } catch (err) {
    alert(err.message);
  }
}

// ==========================================
// UPLOAD PANEL
// ==========================================

async function renderUploadPanel() {
  const main = document.querySelector('.main-content');
  if (!main) return;

  main.innerHTML = `
    <section class="upload-page">

      <h2>Upload Resources</h2>

      <p>Choose where your resource belongs before uploading it.</p>

      <div id="uploadPanel" class="section">

        <label
          for="uploadFolderSelect"
          style="display:block;margin-bottom:8px;font-weight:600;"
        >
          Upload destination
        </label>

        <select
          id="uploadFolderSelect"
          style="width:100%;max-width:480px;padding:12px;border:1px solid #ddd;border-radius:10px;margin-bottom:16px;"
        >
          <option value="">Root (No folder)</option>
        </select>

        <p
          id="uploadDestinationHint"
          style="margin:0 0 16px;color:#777;"
        >
          Your file will be saved in the main library.
        </p>

        <button id="uploadBtn" class="actionBtn">
          ↑ Select File to Upload
        </button>

        <p
          id="uploadStatus"
          role="status"
          style="margin-top:14px;"
        ></p>

      </div>

    </section>
  `;

  const select = document.getElementById('uploadFolderSelect');
  const hint = document.getElementById('uploadDestinationHint');
  const uploadButton = document.getElementById('uploadBtn');

  try {
    const folders = await apiRequest('/folders');

    if (!Array.isArray(folders)) {
      throw new Error('Unable to load folders.');
    }

    populateFolderSelect(select, folders);

    if (currentFolderId) {
      select.value = String(currentFolderId);
    }

    updateUploadDestinationHint(select, hint);

  } catch (err) {
    const option = element('option', 'Unable to load folders');
    option.disabled = true;
    select.appendChild(option);

    hint.textContent = err.message;
  }

  select.addEventListener('change', () => {
    updateUploadDestinationHint(select, hint);
  });

  uploadButton.addEventListener('click', () => {
    const selectedFolderId = select.value || null;
    openUploadDialog(selectedFolderId);
  });
}

// ==========================================
// BUILD NESTED FOLDER DROPDOWN
// ==========================================

function populateFolderSelect(select, folders) {
  if (!select) return;

  select.replaceChildren();

  const rootOption = document.createElement('option');
  rootOption.value = '';
  rootOption.textContent = 'Root (No folder)';
  select.appendChild(rootOption);

  const visited = new Set();

  function addFolderOptions(parentId = null, depth = 0) {
    const children = folders
      .filter(folder =>
        String(folder.parentId || '') === String(parentId || '')
      )
      .sort((a, b) =>
        String(a.name).localeCompare(String(b.name))
      );

    children.forEach(folder => {
      const id = String(folder.id);

      if (visited.has(id)) return;
      visited.add(id);

      const option = document.createElement('option');
      option.value = id;
      option.textContent = `${'— '.repeat(depth)}${folder.name}`;

      select.appendChild(option);

      addFolderOptions(folder.id, depth + 1);
    });
  }

  addFolderOptions();

  folders.forEach(folder => {
    const id = String(folder.id);

    if (!visited.has(id)) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = folder.name;
      select.appendChild(option);
      visited.add(id);

      addFolderOptions(folder.id, 1);
    }
  });
}

// ==========================================
// UPLOAD DESTINATION MESSAGE
// ==========================================

function updateUploadDestinationHint(select, hint) {
  if (!select || !hint) return;

  if (!select.value) {
    hint.textContent =
      'Your file will be saved in the main library (Root).';
    return;
  }

  const selectedOption = select.options[select.selectedIndex];

  hint.textContent =
    `Your file will be saved inside: ${selectedOption.textContent}`;
}

// ==========================================
// FILE UPLOAD
// ==========================================

function openUploadDialog(folderId = null) {
  const fileInput = document.createElement('input');

  fileInput.type = 'file';
  fileInput.accept = '*/*';

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    const uploadButton = document.getElementById('uploadBtn');
    const uploadStatus = document.getElementById('uploadStatus');

    if (uploadStatus) {
      uploadStatus.textContent = `Preparing ${file.name}...`;
    }

    if (uploadButton) {
      uploadButton.disabled = true;
      uploadButton.textContent = 'Uploading...';
    }

    try {
      const base64 = await readFileAsBase64(file);

      await apiRequest('/files/upload', {
        method: 'POST',

        body: JSON.stringify({
          name: file.name,
          mime: file.type || 'application/octet-stream',
          folderId: folderId || null,
          contentBase64: base64,
          price: 0,
          isFree: true,
          isPublished: false
        })
      });

      if (uploadStatus) {
        uploadStatus.textContent = 'File uploaded successfully!';
      }

      alert(
        folderId
          ? 'File uploaded successfully into the selected folder!'
          : 'File uploaded successfully into your main library!'
      );

      if (currentSection === 'overview') {
        await initDashboardData();

      } else if (currentSection === 'library' || currentSection === 'all-files') {
        await loadLibrary();

      } else if (currentSection === 'folders') {
        await loadFolderTree();

      } else if (currentSection === 'upload') {
        const status = document.getElementById('uploadStatus');

        if (status) {
          status.textContent = 'Your resource has been uploaded successfully.';
        }
      }

    } catch (err) {
      console.error('Upload error:', err);

      if (uploadStatus) {
        uploadStatus.textContent = `Upload failed: ${err.message}`;
      }

      alert(err.message);

    } finally {
      if (uploadButton) {
        uploadButton.disabled = false;
        uploadButton.textContent = '↑ Select File to Upload';
      }
    }
  });

  fileInput.click();
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.split(',')[1] || '');
    };

    reader.onerror = () => {
      reject(new Error('Unable to read selected file.'));
    };

    reader.readAsDataURL(file);
  });
}

// ==========================================
// DOWNLOAD FILES
// ==========================================

async function downloadFile(file) {
  try {
    const token = getToken();

    const response = await fetch(
      `${API}/files/${encodeURIComponent(file.id)}/download`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Download failed.');
    }

    const blob = await response.blob();

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = file.originalName || file.name || 'download';

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  } catch (err) {
    alert(err.message);
  }
}

// ==========================================
// DELETE FILES
// ==========================================

async function deleteFile(file) {
  if (!confirm(
    `Delete "${file.originalName || file.name || 'this file'}"?`
  )) {
    return;
  }

  try {
    await apiRequest(
      `/files/${encodeURIComponent(file.id)}`,
      {
        method: 'DELETE'
      }
    );

    if (currentSection === 'library' || currentSection === 'all-files') {
      await loadLibrary();

    } else if (currentSection === 'folders' && currentFolderId) {
      await loadLibraryForFolder(currentFolderId);

    } else {
      await initDashboardData();
    }

  } catch (err) {
    alert(err.message);
  }
}

// ==========================================
// DASHBOARD DATA
// ==========================================

async function initDashboardData() {
  if (!getToken()) return;

  try {
    const meData = await apiRequest('/auth/me');

    const welcome = document.getElementById('welcomeMsg');

    if (welcome) {
      welcome.textContent = `Welcome, ${meData.name || 'User'}`;
    }

    const [files, purchases] = await Promise.all([
      apiRequest('/files'),
      apiRequest('/purchases')
    ]);

    const safeFiles = Array.isArray(files) ? files : [];
    const safePurchases = Array.isArray(purchases) ? purchases : [];

    const totalRevenue = safePurchases.reduce(
      (sum, purchase) =>
        sum + safeNumber(purchase.amount),
      0
    );

    const stats = document.getElementById('statsSection');

    if (stats) {
      stats.innerHTML = `
        <div class="card">
          <h3>Total Resources</h3>
          <p>${safeFiles.length}</p>
        </div>

        <div class="card">
          <h3>Total Purchases</h3>
          <p>${safePurchases.length}</p>
        </div>

        <div class="card">
          <h3>Revenue</h3>
          <p>${formatMoney(totalRevenue)}</p>
        </div>
      `;
    }

    renderRecentUploads(safeFiles);

    const activityList = document.getElementById('activityList');

    if (activityList) {
      activityList.replaceChildren();

      safePurchases.slice(-5).reverse().forEach(purchase => {
        activityList.appendChild(
          element(
            'li',
            `Purchase ${purchase.id} - ${formatMoney(purchase.amount)}`
          )
        );
      });

      if (!safePurchases.length) {
        activityList.appendChild(
          element('li', 'No recent activity.')
        );
      }
    }

    if (document.getElementById('folderTree')) {
      await loadFolderTree();
    }

  } catch (err) {
    console.error('Dashboard data error:', err);
  }
}

// ==========================================
// RECENT UPLOADS
// ==========================================

function renderRecentUploads(files = []) {
  const tbody = document.querySelector('#uploadsTable tbody');
  if (!tbody) return;

  tbody.replaceChildren();

  files.slice(-5).reverse().forEach(file => {
    const row = document.createElement('tr');

    row.appendChild(
      element('td', file.originalName || file.name || 'Untitled')
    );

    row.appendChild(element('td', file.mime || 'File'));
    row.appendChild(element('td', formatDate(file.created)));

    row.appendChild(
      element('td', file.isPublished ? 'Published' : 'Draft')
    );

    const actionCell = document.createElement('td');

    const button = element('button', 'Download', 'downloadBtn');

    button.addEventListener('click', () => downloadFile(file));

    actionCell.appendChild(button);
    row.appendChild(actionCell);

    tbody.appendChild(row);
  });

  if (!files.length) {
    const row = document.createElement('tr');
    const cell = element('td', 'No uploads yet.');

    cell.colSpan = 5;

    row.appendChild(cell);
    tbody.appendChild(row);
  }
}

// ==========================================
// USERS — RESERVED FOR LATER
// ==========================================

function renderUsers() {
  const main = document.querySelector('.main-content');

  if (main) {
    main.innerHTML = `
      <h2>Users</h2>
      <div id="usersTable">
        User management coming soon.
      </div>
    `;
  }
}

// ==========================================
// PURCHASES — RESERVED FOR LATER
// ==========================================

async function renderPurchases() {
  const main = document.querySelector('.main-content');
  if (!main) return;

  main.innerHTML = `
    <h2>Purchases</h2>
    <div id="purchasesTable">Loading purchases...</div>
  `;

  const container = document.getElementById('purchasesTable');

  try {
    const purchases = await apiRequest('/purchases');

    if (!Array.isArray(purchases) || !purchases.length) {
      showMessage(container, 'No purchases found.');
      return;
    }

    const table = element('table', null, 'table');

    const head = document.createElement('thead');
    const header = document.createElement('tr');

    [
      'Purchase ID',
      'File ID',
      'Amount',
      'Status',
      'Date'
    ].forEach(label => {
      header.appendChild(element('th', label));
    });

    head.appendChild(header);

    const body = document.createElement('tbody');

    purchases.forEach(purchase => {
      const row = document.createElement('tr');

      row.appendChild(element('td', purchase.id));
      row.appendChild(element('td', purchase.fileId));

      row.appendChild(
        element('td', formatMoney(purchase.amount))
      );

      row.appendChild(element('td', purchase.status));
      row.appendChild(element('td', formatDate(purchase.created)));

      body.appendChild(row);
    });

    table.append(head, body);
    container.replaceChildren(table);

  } catch (err) {
    showMessage(container, err.message);
  }
}

// ==========================================
// ANALYTICS
// ==========================================

async function renderAnalytics() {
  const main = document.querySelector('.main-content');
  if (!main) return;

  main.innerHTML = `
    <section class="analytics-page">

      <div>
        <span style="color:#9b7db6;font-size:12px;font-weight:700;letter-spacing:2px;">
          YOUR LIBRARY AT A GLANCE
        </span>

        <h2 style="margin:8px 0;">Analytics & Insights</h2>

        <p class="subtitle">
          Understand your resources, publishing activity and earnings.
        </p>
      </div>

      <div id="analyticsContent">
        <p>Gathering your library insights...</p>
      </div>

    </section>
  `;

  const container = document.getElementById('analyticsContent');

  try {
    const [files, purchases, folders] = await Promise.all([
      apiRequest('/files'),
      apiRequest('/purchases'),
      apiRequest('/folders')
    ]);

    const safeFiles = Array.isArray(files) ? files : [];
    const safePurchases = Array.isArray(purchases) ? purchases : [];
    const safeFolders = Array.isArray(folders) ? folders : [];

    const published = safeFiles.filter(file => file.isPublished).length;
    const drafts = safeFiles.length - published;

    const revenue = safePurchases.reduce(
      (sum, purchase) => sum + safeNumber(purchase.amount),
      0
    );

    const averagePrice = safePurchases.length
      ? revenue / safePurchases.length
      : 0;

    const typeCounts = {};

    safeFiles.forEach(file => {
      const mime = String(file.mime || '').toLowerCase();

      let type = 'Other';

      if (mime.includes('pdf')) type = 'PDF';
      else if (mime.startsWith('image/')) type = 'Images';
      else if (mime.startsWith('video/')) type = 'Videos';
      else if (mime.startsWith('audio/')) type = 'Audio';
      else if (mime.includes('word') || mime.includes('document')) type = 'Documents';
      else if (mime.includes('sheet') || mime.includes('excel')) type = 'Spreadsheets';
      else if (mime.includes('presentation') || mime.includes('powerpoint')) type = 'Presentations';
      else if (mime.includes('zip') || mime.includes('compressed')) type = 'Archives';

      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });

    const typeEntries = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1]);

    const maxTypeCount = Math.max(
      1,
      ...typeEntries.map(item => item[1])
    );

    const recentUploads = [...safeFiles]
      .sort((a, b) => new Date(b.created || 0) - new Date(a.created || 0))
      .slice(0, 5);

    container.replaceChildren();

    const stats = document.createElement('div');
    stats.className = 'velora-stat-grid';

    const metricData = [
      {
        label: 'Total Resources',
        value: safeFiles.length,
        note: 'Files in your library'
      },
      {
        label: 'Published Resources',
        value: published,
        note: 'Visible as published'
      },
      {
        label: 'Total Folders',
        value: safeFolders.length,
        note: 'Your organized spaces'
      },
      {
        label: 'Total Purchases',
        value: safePurchases.length,
        note: 'Recorded transactions'
      },
      {
        label: 'Total Revenue',
        value: formatMoney(revenue),
        note: 'Based on recorded purchases'
      },
      {
        label: 'Average Purchase',
        value: formatMoney(averagePrice),
        note: 'Average recorded amount'
      }
    ];

    metricData.forEach(metric => {
      const card = document.createElement('article');
      card.className = 'analytics-card';

      const label = element('div', metric.label, 'metric-label');
      const value = element('p', metric.value, 'metric-value');
      const note = element('div', metric.note, 'metric-note');

      card.append(label, value, note);
      stats.appendChild(card);
    });

    container.appendChild(stats);

    const layout = document.createElement('div');
    layout.className = 'analytics-layout';

    // Resource publishing status
    const statusCard = document.createElement('section');
    statusCard.className = 'chart-card';

    statusCard.innerHTML = `
      <h3>Publishing Overview</h3>
      <p class="subtitle">How your resources are distributed.</p>
      <div id="publishingBars"></div>
    `;

    const publishingBars = statusCard.querySelector('#publishingBars');

    const publishingData = [
      { label: 'Published', count: published },
      { label: 'Drafts', count: drafts }
    ];

    publishingData.forEach(item => {
      const percentage = safeFiles.length
        ? (item.count / safeFiles.length) * 100
        : 0;

      const row = document.createElement('div');
      row.style.marginTop = '20px';

      const heading = document.createElement('div');
      heading.style.display = 'flex';
      heading.style.justifyContent = 'space-between';
      heading.style.marginBottom = '8px';

      heading.append(
        element('strong', item.label),
        element('span', `${item.count} (${Math.round(percentage)}%)`)
      );

      const track = element('div', null, 'velora-progress-track');
      const fill = element('div', null, 'velora-progress-fill');

      fill.style.width = `${percentage}%`;

      track.appendChild(fill);
      row.append(heading, track);
      publishingBars.appendChild(row);
    });

    // File types
    const typesCard = document.createElement('section');
    typesCard.className = 'chart-card';

    typesCard.innerHTML = `
      <h3>Resource Categories</h3>
      <p class="subtitle">A breakdown of your uploaded file types.</p>
      <div id="resourceTypes"></div>
    `;

    const resourceTypes = typesCard.querySelector('#resourceTypes');

    if (!typeEntries.length) {
      resourceTypes.appendChild(
        createEmptyState('Upload your first resource to see the breakdown.')
      );
    } else {
      typeEntries.forEach(([type, count]) => {
        const row = document.createElement('div');
        row.className = 'analytics-bar-row';

        const label = element('span', type);
        const bar = element('div', null, 'analytics-bar');
        const fill = document.createElement('span');

        fill.style.width = `${(count / maxTypeCount) * 100}%`;

        bar.appendChild(fill);

        row.append(
          label,
          bar,
          element('strong', String(count))
        );

        resourceTypes.appendChild(row);
      });
    }

    // Recent uploads
    const recentCard = document.createElement('section');
    recentCard.className = 'chart-card';

    recentCard.innerHTML = `
      <h3>Recent Uploads</h3>
      <p class="subtitle">Your latest additions to VELORA.</p>
      <div id="recentAnalyticsUploads"></div>
    `;

    const recentContainer =
      recentCard.querySelector('#recentAnalyticsUploads');

    if (!recentUploads.length) {
      recentContainer.appendChild(
        createEmptyState('No uploads yet. Your first resource will appear here.')
      );
    } else {
      recentUploads.forEach(file => {
        const row = document.createElement('div');

        row.style.padding = '12px 0';
        row.style.borderBottom = '1px solid #eee7f1';

        const name = element(
          'strong',
          file.originalName || file.name || 'Untitled'
        );

        const details = element(
          'p',
          `${file.isPublished ? 'Published' : 'Draft'} · ${formatDate(file.created)}`
        );

        details.style.margin = '6px 0 0';
        details.style.fontSize = '12px';
        details.style.color = '#91859a';

        row.append(name, details);
        recentContainer.appendChild(row);
      });
    }

    // Insight card
    const insightCard = document.createElement('section');
    insightCard.className = 'chart-card';

    insightCard.innerHTML = `
      <h3>Library Insights</h3>
      <p class="subtitle">A few useful observations about your workspace.</p>
      <div id="libraryInsights"></div>
    `;

    const insights = insightCard.querySelector('#libraryInsights');

    const publicationRate = safeFiles.length
      ? Math.round((published / safeFiles.length) * 100)
      : 0;

    const insightMessages = [
      `${safeFiles.length} resources are currently stored in your library.`,
      `${safeFolders.length} folders help organize your resources.`,
      `${publicationRate}% of your resources are published.`,
      `${drafts} resources are currently saved as drafts.`,
      `${safePurchases.length} purchases have been recorded.`
    ];

    insightMessages.forEach(message => {
      const item = document.createElement('p');
      item.textContent = `✧  ${message}`;
      item.style.lineHeight = '1.7';
      insights.appendChild(item);
    });

    layout.append(
      statusCard,
      typesCard,
      recentCard,
      insightCard
    );

    container.appendChild(layout);

    const note = element(
      'p',
      'Analytics are calculated from the resources, folders and purchase records currently available in your VELORA backend.'
    );

    note.style.fontSize = '12px';
    note.style.color = '#968a9d';
    note.style.marginTop = '22px';

    container.appendChild(note);

  } catch (err) {
    console.error('Analytics error:', err);
    showMessage(container, `Unable to load analytics: ${err.message}`);
  }
}

// ==========================================
// ACTIVITY LOG
// ==========================================

async function renderActivity() {
  const main = document.querySelector('.main-content');
  if (!main) return;

  main.innerHTML = `
    <section class="activity-page">

      <span style="color:#9b7db6;font-size:12px;font-weight:700;letter-spacing:2px;">
        YOUR WORKSPACE HISTORY
      </span>

      <h2 style="margin:8px 0;">Activity Log</h2>

      <p class="subtitle">
        A little timeline of what's happening inside your VELORA library.
      </p>

      <div id="activityLog">
        <p>Gathering your recent activity...</p>
      </div>

    </section>
  `;

  const container = document.getElementById('activityLog');

  try {
    const [files, purchases, folders] = await Promise.all([
      apiRequest('/files'),
      apiRequest('/purchases'),
      apiRequest('/folders')
    ]);

    const safeFiles = Array.isArray(files) ? files : [];
    const safePurchases = Array.isArray(purchases) ? purchases : [];
    const safeFolders = Array.isArray(folders) ? folders : [];

    const activities = [];

    safeFiles.forEach(file => {
      activities.push({
        type: 'upload',
        title: 'Resource uploaded',
        description: file.originalName || file.name || 'A new resource was added.',
        date: file.created,
        icon: '↑'
      });
    });

    safeFolders.forEach(folder => {
      activities.push({
        type: 'folder',
        title: 'Folder created',
        description: `The folder "${folder.name}" is part of your library.`,
        date: folder.created,
        icon: '▣'
      });
    });

    safePurchases.forEach(purchase => {
      activities.push({
        type: 'purchase',
        title: 'Purchase recorded',
        description: `Purchase ${purchase.id} · ${formatMoney(purchase.amount)}`,
        date: purchase.created,
        icon: '＄'
      });
    });

    activities.sort((a, b) => {
      const dateA = new Date(a.date || 0).getTime();
      const dateB = new Date(b.date || 0).getTime();

      return dateB - dateA;
    });

    container.replaceChildren();

    // Summary
    const summary = document.createElement('div');
    summary.className = 'velora-stat-grid';

    const summaryItems = [
      { label: 'Uploads', value: safeFiles.length },
      { label: 'Folders', value: safeFolders.length },
      { label: 'Purchases', value: safePurchases.length },
      { label: 'Total Events', value: activities.length }
    ];

    summaryItems.forEach(item => {
      const card = document.createElement('article');
      card.className = 'analytics-card';

      card.append(
        element('div', item.label, 'metric-label'),
        element('p', String(item.value), 'metric-value')
      );

      summary.appendChild(card);
    });

    container.appendChild(summary);

    const timeline = document.createElement('div');
    timeline.className = 'activity-timeline';

    if (!activities.length) {
      timeline.appendChild(
        createEmptyState('Your activity timeline is waiting for its first event. Upload a file or create a folder to get started.')
      );

      container.appendChild(timeline);
      return;
    }

    activities.slice(0, 100).forEach(activity => {
      const entry = document.createElement('article');
      entry.className = 'activity-entry';

      const dot = element('span', null, 'activity-dot');
      const heading = element('h4', `${activity.icon}  ${activity.title}`);
      const description = element('p', activity.description);
      const time = element('time', formatDateTime(activity.date));

      entry.append(dot, heading, description, time);
      timeline.appendChild(entry);
    });

    container.appendChild(timeline);

    const note = element(
      'p',
      'This timeline is generated from the records currently available in your backend. It does not yet track sign-ins, edits or deletions.'
    );

    note.style.fontSize = '12px';
    note.style.color = '#968a9d';
    note.style.marginTop = '20px';

    container.appendChild(note);

  } catch (err) {
    console.error('Activity log error:', err);
    showMessage(container, `Unable to load activity: ${err.message}`);
  }
}

// ==========================================
// SETTINGS
// ==========================================

function renderSettings() {
  const main = document.querySelector('.main-content');
  if (!main) return;

  const preferences = getPreferences();

  main.innerHTML = `
    <section class="settings-page">

      <span style="color:#9b7db6;font-size:12px;font-weight:700;letter-spacing:2px;">
        MAKE VELORA YOURS
      </span>

      <h2 style="margin:8px 0;">Settings & Preferences</h2>

      <p class="subtitle">
        Adjust the look and feel of your personal VELORA workspace.
      </p>

      <section class="settings-card">

        <h3>Appearance</h3>

        <p class="subtitle">
          Choose the atmosphere you want while working.
        </p>

        <div class="settings-option">

          <div>
            <p>Light appearance ☀️</p>
            <small>A soft, bright workspace.</small>
          </div>

          <button
            class="velora-theme-choice"
            id="lightThemeBtn"
            type="button"
          >
            Light
          </button>

        </div>

        <div class="settings-option">

          <div>
            <p>Dark appearance 🌙</p>
            <small>A calm, darker workspace.</small>
          </div>

          <button
            class="velora-theme-choice"
            id="darkThemeBtn"
            type="button"
          >
            Dark
          </button>

        </div>

      </section>

      <section class="settings-card">

        <h3>Typography</h3>

        <p class="subtitle">
          Choose the font that feels right for your workspace.
        </p>

        <div class="settings-option">

          <div>
            <p>Workspace font</p>
            <small>Changes the font throughout your dashboard.</small>
          </div>

          <select
            id="fontSelect"
            class="settings-select"
          >
            <option value="DM Sans">DM Sans — Modern</option>
            <option value="Plus Jakarta Sans">Plus Jakarta Sans — Clean</option>
            <option value="Poppins">Poppins — Friendly</option>
            <option value="Lato">Lato — Minimal</option>
            <option value="Georgia">Georgia — Classic</option>
            <option value="Arial">Arial — Simple</option>
          </select>

        </div>

        <div class="settings-preview velora-preference-preview">

          <h4>✧ A little space for everything.</h4>

          <p>
            This is how your selected typography and appearance will feel
            throughout your VELORA workspace.
          </p>

        </div>

      </section>

      <section class="settings-card">

        <h3>Workspace Preferences</h3>

        <div class="settings-option">

          <div>
            <p>Your preferences</p>
            <small>Your theme and font choices are saved in this browser.</small>
          </div>

          <span id="preferenceStatus">Saved locally</span>

        </div>

        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px;">

          <button
            class="velora-settings-button"
            id="resetPreferencesBtn"
            type="button"
          >
            Reset preferences
          </button>

          <button
            class="velora-settings-button"
            id="backToOverviewBtn"
            type="button"
          >
            Back to overview
          </button>

        </div>

      </section>

      <p style="font-size:12px;color:#968a9d;margin-top:20px;">
        More workspace settings, account controls and notification preferences can be added as VELORA grows.
      </p>

    </section>
  `;

  const lightButton = document.getElementById('lightThemeBtn');
  const darkButton = document.getElementById('darkThemeBtn');
  const fontSelect = document.getElementById('fontSelect');

  function refreshSettingsButtons() {
    const current = getPreferences();

    lightButton.classList.toggle(
      'active',
      current.theme === 'light'
    );

    darkButton.classList.toggle(
      'active',
      current.theme === 'dark'
    );

    fontSelect.value = current.font;
  }

  function updatePreference(changes) {
    const updated = {
      ...getPreferences(),
      ...changes
    };

    savePreferences(updated);
    applyPreferences();
    refreshSettingsButtons();

    const status = document.getElementById('preferenceStatus');

    if (status) {
      status.textContent = '✓ Preferences saved';
    }
  }

  lightButton.addEventListener('click', () => {
    updatePreference({ theme: 'light' });
  });

  darkButton.addEventListener('click', () => {
    updatePreference({ theme: 'dark' });
  });

  fontSelect.addEventListener('change', () => {
    updatePreference({ font: fontSelect.value });
  });

  document.getElementById('resetPreferencesBtn')
    .addEventListener('click', () => {
      const confirmed = confirm(
        'Reset your theme and font preferences to the default settings?'
      );

      if (!confirmed) return;

      savePreferences({ ...DEFAULT_PREFERENCES });
      applyPreferences();
      refreshSettingsButtons();

      const status = document.getElementById('preferenceStatus');

      if (status) {
        status.textContent = 'Preferences reset successfully';
      }
    });

  document.getElementById('backToOverviewBtn')
    .addEventListener('click', () => {
      document.querySelectorAll('.nav a')
        .forEach(link => {
          link.classList.toggle(
            'active',
            link.dataset.section === 'overview'
          );
        });

      switchSection('overview');
    });

  refreshSettingsButtons();
}

// ==========================================
// APPLICATION ENTRY POINT
// ==========================================

window.addEventListener('DOMContentLoaded', () => {
  applyPreferences();

  if (getToken()) {
    renderDashboard();
  } else {
    showLogin();
  }
});
