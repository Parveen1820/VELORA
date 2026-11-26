
// ==========================================
// VELORA - Backend Server
// Node.js built-in modules only
// ==========================================

import { createServer } from 'node:http';
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  unlinkSync
} from 'node:fs';
import {
  join,
  resolve,
  dirname,
  extname,
  sep
} from 'node:path';
import { parse, fileURLToPath } from 'node:url';
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual
} from 'node:crypto';

// ==========================================
// CONFIGURATION
// ==========================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = Number(process.env.PORT) || 4000;

const possibleRoots = [
  resolve(__dirname, '..'),
  resolve(__dirname, '..', '..'),
  resolve(process.cwd())
];

const ROOT =
  possibleRoots.find(path =>
    existsSync(join(path, 'frontend', 'public'))
  ) || resolve(__dirname, '..');

const FRONTEND_PUBLIC = join(ROOT, 'frontend', 'public');
const DATA_DIR = join(ROOT, 'backend', 'data');
const UPLOAD_DIR = join(DATA_DIR, 'uploads');

const USERS_FILE = join(DATA_DIR, 'users.json');
const FOLDERS_FILE = join(DATA_DIR, 'folders.json');
const FILES_FILE = join(DATA_DIR, 'files.json');
const PURCHASES_FILE = join(DATA_DIR, 'purchases.json');
const BOOKMARKS_FILE = join(DATA_DIR, 'bookmarks.json');
const TOKEN_SECRET_FILE = join(DATA_DIR, '.token-secret');

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const TOKEN_LIFETIME_SECONDS = 7 * 24 * 60 * 60;

if (!existsSync(FRONTEND_PUBLIC)) {
  console.error('Frontend directory not found:', FRONTEND_PUBLIC);
  process.exit(1);
}

mkdirSync(DATA_DIR, { recursive: true });
mkdirSync(UPLOAD_DIR, { recursive: true });

// Keep the signing secret stable across server restarts.
if (!existsSync(TOKEN_SECRET_FILE)) {
  writeFileSync(
    TOKEN_SECRET_FILE,
    randomBytes(48).toString('hex'),
    { mode: 0o600 }
  );
}

const TOKEN_SECRET = readFileSync(TOKEN_SECRET_FILE, 'utf8').trim();

// ==========================================
// JSON STORAGE HELPERS
// ==========================================

function readJSON(file) {
  if (!existsSync(file)) return [];

  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Could not read ${file}:`, error.message);
    return [];
  }
}

function writeJSON(file, data) {
  writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function loadUsers() {
  return readJSON(USERS_FILE);
}

function loadFolders() {
  return readJSON(FOLDERS_FILE);
}

function loadFiles() {
  return readJSON(FILES_FILE);
}

function loadPurchases() {
  return readJSON(PURCHASES_FILE);
}

function loadBookmarks() {
  return readJSON(BOOKMARKS_FILE);
}

// ==========================================
// DEMO USERS
// ==========================================

function ensureDemoUsers() {
  if (existsSync(USERS_FILE)) return;

  const demoUsers = [
    {
      id: '1',
      name: 'Admin',
      email: 'admin@velora.demo',
      passwordHash: createHash('sha256')
        .update('VeloraAdmin@123')
        .digest('hex'),
      role: 'ADMIN'
    },
    {
      id: '2',
      name: 'User',
      email: 'user@velora.demo',
      passwordHash: createHash('sha256')
        .update('VeloraUser@123')
        .digest('hex'),
      role: 'USER'
    }
  ];

  writeJSON(USERS_FILE, demoUsers);
}

ensureDemoUsers();

// ==========================================
// AUTHENTICATION
// ==========================================

function signToken(user) {
  const payload = {
    id: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS
  };

  const encodedPayload = Buffer
    .from(JSON.stringify(payload))
    .toString('base64url');

  const signature = createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

function verifyToken(token) {
  try {
    if (typeof token !== 'string') return null;

    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [encodedPayload, suppliedSignature] = parts;

    const expectedSignature = createHmac('sha256', TOKEN_SECRET)
      .update(encodedPayload)
      .digest('base64url');

    const suppliedBuffer = Buffer.from(suppliedSignature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
      suppliedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(suppliedBuffer, expectedBuffer)
    ) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    );

    if (
      !payload.id ||
      !payload.role ||
      !payload.exp ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    const user = loadUsers().find(
      item => item.id === payload.id && item.role === payload.role
    );

    return user
      ? { id: user.id, role: user.role }
      : null;
  } catch {
    return null;
  }
}

function getAuthUser(req) {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    return null;
  }

  return verifyToken(header.slice(7));
}

function isAdmin(authUser) {
  return authUser?.role === 'ADMIN';
}

function canAccessOwner(ownerId, authUser) {
  return ownerId === authUser.id || isAdmin(authUser);
}

// ==========================================
// HTTP HELPERS
// ==========================================

function jsonResponse(res, status, data) {
  if (res.writableEnded || res.destroyed) return;

  const body = JSON.stringify(data);

  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });

  res.end(body);
}

function readBody(req, maxBytes = 30 * 1024 * 1024) {
  return new Promise((resolveBody, reject) => {
    let body = '';
    let size = 0;
    let settled = false;

    req.on('data', chunk => {
      if (settled) return;

      size += chunk.length;

      if (size > maxBytes) {
        settled = true;
        reject(new Error('Request body is too large.'));
        req.destroy();
        return;
      }

      body += chunk.toString('utf8');
    });

    req.on('end', () => {
      if (settled) return;

      try {
        settled = true;
        resolveBody(body ? JSON.parse(body) : {});
      } catch {
        settled = true;
        reject(new Error('Invalid JSON body.'));
      }
    });

    req.on('error', error => {
      if (settled) return;

      settled = true;
      reject(error);
    });
  });
}

function makeId() {
  return randomBytes(8).toString('hex');
}

function safeFileName(name) {
  return String(name || 'download')
    .replace(/[\/\\\r\n"]/g, '_')
    .replace(/[\x00-\x1f]/g, '_');
}

function sendFile(res, file, disposition = 'attachment') {
  try {
    if (!file.storedPath || !existsSync(file.storedPath)) {
      return jsonResponse(res, 404, {
        message: 'Stored file not found.'
      });
    }

    const data = readFileSync(file.storedPath);
    const name = safeFileName(file.originalName || file.name);

    res.writeHead(200, {
      'Content-Type': file.mime || 'application/octet-stream',
      'Content-Length': data.length,
      'Content-Disposition': `${disposition}; filename="${name}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store'
    });

    return res.end(data);
  } catch (error) {
    console.error('File delivery error:', error);

    return jsonResponse(res, 500, {
      message: 'Could not read the uploaded file.'
    });
  }
}

function canDownloadFile(file, authUser) {
  const isOwner = file.ownerId === authUser.id;
  const admin = isAdmin(authUser);

  const purchased = loadPurchases().some(
    purchase =>
      purchase.userId === authUser.id &&
      purchase.fileId === file.id &&
      purchase.status === 'SUCCESS'
  );

  const isPublicFree = file.isPublished && file.isFree;

  return isOwner || admin || isPublicFree || purchased;
}

// ==========================================
// AUTH ROUTES
// ==========================================

async function handleAuth(req, res, url) {
  if (
    url.pathname === '/api/auth/login' &&
    req.method === 'POST'
  ) {
    try {
      const { email, password } = await readBody(req);

      if (!email || !password) {
        return jsonResponse(res, 400, {
          message: 'Email and password are required.'
        });
      }

      const normalizedEmail = String(email).trim().toLowerCase();

      const user = loadUsers().find(
        item => item.email.toLowerCase() === normalizedEmail
      );

      if (!user) {
        return jsonResponse(res, 401, {
          message: 'Invalid credentials.'
        });
      }

      const hash = createHash('sha256')
        .update(String(password))
        .digest('hex');

      if (hash !== user.passwordHash) {
        return jsonResponse(res, 401, {
          message: 'Invalid credentials.'
        });
      }

      return jsonResponse(res, 200, {
        token: signToken(user),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      return jsonResponse(res, 400, {
        message: error.message
      });
    }
  }

  if (
    url.pathname === '/api/auth/me' &&
    req.method === 'GET'
  ) {
    const authUser = getAuthUser(req);

    if (!authUser) {
      return jsonResponse(res, 401, {
        message: 'Invalid or missing token.'
      });
    }

    const user = loadUsers().find(
      item => item.id === authUser.id
    );

    if (!user) {
      return jsonResponse(res, 404, {
        message: 'User not found.'
      });
    }

    return jsonResponse(res, 200, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  }

  return false;
}

// ==========================================
// FOLDER ROUTES
// ==========================================

async function handleFolders(req, res, url, authUser) {
  const folders = loadFolders();

  if (
    url.pathname === '/api/folders' &&
    req.method === 'GET'
  ) {
    return jsonResponse(
      res,
      200,
      folders.filter(folder =>
        canAccessOwner(folder.ownerId, authUser)
      )
    );
  }

  if (
    url.pathname === '/api/folders' &&
    req.method === 'POST'
  ) {
    try {
      const {
        name,
        description,
        color,
        icon,
        parentId
      } = await readBody(req);

      if (
        typeof name !== 'string' ||
        !name.trim()
      ) {
        return jsonResponse(res, 400, {
          message: 'Folder name is required.'
        });
      }

      if (parentId) {
        const parent = folders.find(
          folder =>
            folder.id === parentId &&
            canAccessOwner(folder.ownerId, authUser)
        );

        if (!parent) {
          return jsonResponse(res, 400, {
            message: 'Parent folder not found.'
          });
        }
      }

      const now = new Date().toISOString();

      const folder = {
        id: makeId(),
        name: name.trim(),
        description: description || '',
        color: color || '#D4EBDD',
        icon: icon || 'folder',
        parentId: parentId || null,
        ownerId: authUser.id,
        created: now,
        updated: now
      };

      folders.push(folder);
      writeJSON(FOLDERS_FILE, folders);

      return jsonResponse(res, 201, folder);
    } catch (error) {
      return jsonResponse(res, 400, {
        message: error.message
      });
    }
  }

  const match = url.pathname.match(
    /^\/api\/folders\/([^/]+)$/
  );

  if (!match) return false;

  if (!['PATCH', 'DELETE'].includes(req.method)) {
    return false;
  }

  const id = decodeURIComponent(match[1]);

  const index = folders.findIndex(
    folder =>
      folder.id === id &&
      canAccessOwner(folder.ownerId, authUser)
  );

  if (index === -1) {
    return jsonResponse(res, 404, {
      message: 'Folder not found.'
    });
  }

  if (req.method === 'PATCH') {
    try {
      const updates = await readBody(req);

      if (
        updates.name !== undefined &&
        (
          typeof updates.name !== 'string' ||
          !updates.name.trim()
        )
      ) {
        return jsonResponse(res, 400, {
          message: 'Folder name cannot be empty.'
        });
      }

      const allowed = [
        'name',
        'description',
        'color',
        'icon'
      ];

      allowed.forEach(key => {
        if (updates[key] !== undefined) {
          folders[index][key] =
            key === 'name'
              ? updates[key].trim()
              : updates[key];
        }
      });

      folders[index].updated = new Date().toISOString();

      writeJSON(FOLDERS_FILE, folders);

      return jsonResponse(res, 200, folders[index]);
    } catch (error) {
      return jsonResponse(res, 400, {
        message: error.message
      });
    }
  }

  if (req.method === 'DELETE') {
    const hasChildren = folders.some(
      folder => folder.parentId === id
    );

    const hasFiles = loadFiles().some(
      file => file.folderId === id
    );

    if (hasChildren || hasFiles) {
      return jsonResponse(res, 400, {
        message: 'Folder is not empty. Delete or move its contents first.'
      });
    }

    folders.splice(index, 1);
    writeJSON(FOLDERS_FILE, folders);

    return jsonResponse(res, 200, {
      message: 'Folder deleted.'
    });
  }

  return false;
}

// ==========================================
// FILE ROUTES
// ==========================================

async function handleFiles(req, res, url, authUser) {
  const files = loadFiles();

  // LIST FILES
  if (
    url.pathname === '/api/files' &&
    req.method === 'GET'
  ) {
    const folderId = url.query.folderId;
    const published = url.query.published;

    let list;

    if (published === 'true') {
      list = files.filter(file => file.isPublished);
    } else {
      list = files.filter(
        file => canAccessOwner(file.ownerId, authUser)
      );
    }

    if (folderId) {
      list = list.filter(
        file => file.folderId === folderId
      );
    }

    return jsonResponse(res, 200, list);
  }

  // UPLOAD FILE
  if (
    url.pathname === '/api/files/upload' &&
    req.method === 'POST'
  ) {
    try {
      const {
        name,
        mime,
        folderId,
        contentBase64,
        price,
        isFree,
        isPublished
      } = await readBody(req);

      if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof contentBase64 !== 'string' ||
        !contentBase64.trim()
      ) {
        return jsonResponse(res, 400, {
          message: 'File name and file content are required.'
        });
      }

      // Accept raw Base64 or a FileReader data URL.
      const base64Content = contentBase64.includes(',')
        ? contentBase64.slice(contentBase64.indexOf(',') + 1)
        : contentBase64;

      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64Content)) {
        return jsonResponse(res, 400, {
          message: 'Invalid Base64 file content.'
        });
      }

      const buffer = Buffer.from(base64Content, 'base64');

      if (!buffer.length) {
        return jsonResponse(res, 400, {
          message: 'Uploaded file is empty or invalid.'
        });
      }

      if (buffer.length > MAX_FILE_SIZE) {
        return jsonResponse(res, 400, {
          message: 'Maximum upload size is 20 MB.'
        });
      }

      if (folderId) {
        const folder = loadFolders().find(
          item =>
            item.id === folderId &&
            canAccessOwner(item.ownerId, authUser)
        );

        if (!folder) {
          return jsonResponse(res, 400, {
            message: 'Target folder not found.'
          });
        }
      }

      const id = makeId();
      const storedPath = join(UPLOAD_DIR, id);

      writeFileSync(storedPath, buffer);

      const numericPrice = Math.max(0, Number(price) || 0);
      const now = new Date().toISOString();

      const newFile = {
        id,
        originalName: name.trim(),
        name: name.trim(),
        storedPath,
        mime: mime || 'application/octet-stream',
        size: buffer.length,
        folderId: folderId || null,
        ownerId: authUser.id,
        price: numericPrice,
        isFree: Boolean(isFree),
        isPublished: Boolean(isPublished),
        created: now,
        updated: now
      };

      try {
        files.push(newFile);
        writeJSON(FILES_FILE, files);
      } catch (error) {
        if (existsSync(storedPath)) unlinkSync(storedPath);
        throw error;
      }

      return jsonResponse(res, 201, {
        id,
        name: newFile.name,
        size: newFile.size
      });
    } catch (error) {
      return jsonResponse(res, 400, {
        message: error.message
      });
    }
  }

  // DOWNLOAD FILE
  const downloadMatch = url.pathname.match(
    /^\/api\/files\/([^/]+)\/download$/
  );

  if (downloadMatch && req.method === 'GET') {
    const id = decodeURIComponent(downloadMatch[1]);
    const file = files.find(item => item.id === id);

    if (!file) {
      return jsonResponse(res, 404, {
        message: 'File not found.'
      });
    }

    if (!canDownloadFile(file, authUser)) {
      return jsonResponse(res, 403, {
        message: 'Access denied.'
      });
    }

    return sendFile(res, file, 'attachment');
  }

  // PREVIEW FILE
  const previewMatch = url.pathname.match(
    /^\/api\/files\/([^/]+)\/preview$/
  );

  if (previewMatch && req.method === 'GET') {
    const id = decodeURIComponent(previewMatch[1]);
    const file = files.find(item => item.id === id);

    if (!file) {
      return jsonResponse(res, 404, {
        message: 'File not found.'
      });
    }

    if (!canDownloadFile(file, authUser)) {
      return jsonResponse(res, 403, {
        message: 'Access denied.'
      });
    }

    // Only safely render common document and image formats inline.
    // HTML and SVG are deliberately excluded to reduce XSS risk.
    const safeInlineTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ];

    const mime = String(file.mime || '').split(';')[0].toLowerCase();

    if (!safeInlineTypes.includes(mime)) {
      return jsonResponse(res, 415, {
        message: 'Preview is not supported for this file type. Download it instead.'
      });
    }

    return sendFile(res, file, 'inline');
  }

  // UPDATE OR DELETE FILE
  const fileMatch = url.pathname.match(
    /^\/api\/files\/([^/]+)$/
  );

  if (!fileMatch) return false;

  if (!['PATCH', 'DELETE'].includes(req.method)) {
    return false;
  }

  const id = decodeURIComponent(fileMatch[1]);

  const index = files.findIndex(
    file =>
      file.id === id &&
      canAccessOwner(file.ownerId, authUser)
  );

  if (index === -1) {
    return jsonResponse(res, 404, {
      message: 'File not found.'
    });
  }

  // UPDATE FILE
  if (req.method === 'PATCH') {
    try {
      const updates = await readBody(req);

      // Rename file.
      if (updates.name !== undefined) {
        if (
          typeof updates.name !== 'string' ||
          !updates.name.trim()
        ) {
          return jsonResponse(res, 400, {
            message: 'File name cannot be empty.'
          });
        }

        const newName = updates.name.trim();

        files[index].name = newName;
        files[index].originalName = newName;
      }

      // Move file to a folder or to the root.
      if (updates.folderId !== undefined) {
        if (updates.folderId !== null && updates.folderId !== '') {
          const folder = loadFolders().find(
            item =>
              item.id === updates.folderId &&
              canAccessOwner(item.ownerId, authUser)
          );

          if (!folder) {
            return jsonResponse(res, 400, {
              message: 'Target folder not found.'
            });
          }
        }

        files[index].folderId = updates.folderId || null;
      }

      if (updates.price !== undefined) {
        const price = Number(updates.price);

        if (!Number.isFinite(price) || price < 0) {
          return jsonResponse(res, 400, {
            message: 'Price must be a valid non-negative number.'
          });
        }

        files[index].price = price;
      }

      if (updates.isFree !== undefined) {
        if (typeof updates.isFree !== 'boolean') {
          return jsonResponse(res, 400, {
            message: 'isFree must be true or false.'
          });
        }

        files[index].isFree = updates.isFree;
      }

      if (updates.isPublished !== undefined) {
        if (typeof updates.isPublished !== 'boolean') {
          return jsonResponse(res, 400, {
            message: 'isPublished must be true or false.'
          });
        }

        files[index].isPublished = updates.isPublished;
      }

      files[index].updated = new Date().toISOString();

      writeJSON(FILES_FILE, files);

      return jsonResponse(res, 200, files[index]);
    } catch (error) {
      return jsonResponse(res, 400, {
        message: error.message
      });
    }
  }

  // DELETE FILE
  if (req.method === 'DELETE') {
    try {
      if (
        files[index].storedPath &&
        existsSync(files[index].storedPath)
      ) {
        unlinkSync(files[index].storedPath);
      }
    } catch (error) {
      console.error('Could not delete stored file:', error);
    }

    files.splice(index, 1);
    writeJSON(FILES_FILE, files);

    const bookmarks = loadBookmarks().filter(
      item => item.fileId !== id
    );

    writeJSON(BOOKMARKS_FILE, bookmarks);

    return jsonResponse(res, 200, {
      message: 'File deleted.'
    });
  }

  return false;
}

// ==========================================
// PURCHASE ROUTES
// ==========================================

async function handlePurchases(req, res, url, authUser) {
  if (url.pathname !== '/api/purchases') {
    return false;
  }

  if (req.method === 'GET') {
    const purchases = loadPurchases();

    const list = isAdmin(authUser)
      ? purchases
      : purchases.filter(
        item => item.userId === authUser.id
      );

    return jsonResponse(res, 200, list);
  }

  if (req.method === 'POST') {
    try {
      const { fileId } = await readBody(req);

      if (!fileId) {
        return jsonResponse(res, 400, {
          message: 'File ID is required.'
        });
      }

      const file = loadFiles().find(
        item => item.id === fileId
      );

      if (!file) {
        return jsonResponse(res, 404, {
          message: 'File not found.'
        });
      }

      if (
        file.ownerId === authUser.id ||
        isAdmin(authUser)
      ) {
        return jsonResponse(res, 400, {
          message: 'You cannot purchase your own resource.'
        });
      }

      if (file.isFree || Number(file.price) <= 0) {
        return jsonResponse(res, 400, {
          message: 'This resource is free.'
        });
      }

      if (!file.isPublished) {
        return jsonResponse(res, 400, {
          message: 'This resource is not published.'
        });
      }

      const purchases = loadPurchases();

      const existing = purchases.find(
        item =>
          item.userId === authUser.id &&
          item.fileId === fileId &&
          item.status === 'SUCCESS'
      );

      if (existing) {
        return jsonResponse(res, 409, {
          message: 'You have already purchased this resource.'
        });
      }

      // DEMO ONLY:
      // This records a successful demo purchase.
      // It is NOT a real payment gateway transaction.
      const purchase = {
        id: makeId(),
        userId: authUser.id,
        fileId,
        amount: Number(file.price) || 0,
        status: 'SUCCESS',
        created: new Date().toISOString()
      };

      purchases.push(purchase);
      writeJSON(PURCHASES_FILE, purchases);

      return jsonResponse(res, 201, purchase);
    } catch (error) {
      return jsonResponse(res, 400, {
        message: error.message
      });
    }
  }

  return false;
}

// ==========================================
// BOOKMARK ROUTES
// ==========================================

function handleBookmarks(req, res, url, authUser) {
  const bookmarks = loadBookmarks();

  if (
    url.pathname === '/api/bookmarks' &&
    req.method === 'GET'
  ) {
    return jsonResponse(
      res,
      200,
      bookmarks.filter(
        item => item.userId === authUser.id
      )
    );
  }

  const match = url.pathname.match(
    /^\/api\/bookmarks\/([^/]+)$/
  );

  if (!match) return false;

  const fileId = decodeURIComponent(match[1]);

  if (req.method === 'POST') {
    const file = loadFiles().find(
      item => item.id === fileId
    );

    if (!file) {
      return jsonResponse(res, 404, {
        message: 'File not found.'
      });
    }

    const alreadyExists = bookmarks.some(
      item =>
        item.userId === authUser.id &&
        item.fileId === fileId
    );

    if (alreadyExists) {
      return jsonResponse(res, 409, {
        message: 'Already bookmarked.'
      });
    }

    const bookmark = {
      id: makeId(),
      userId: authUser.id,
      fileId,
      created: new Date().toISOString()
    };

    bookmarks.push(bookmark);
    writeJSON(BOOKMARKS_FILE, bookmarks);

    return jsonResponse(res, 201, bookmark);
  }

  if (req.method === 'DELETE') {
    const index = bookmarks.findIndex(
      item =>
        item.userId === authUser.id &&
        item.fileId === fileId
    );

    if (index === -1) {
      return jsonResponse(res, 404, {
        message: 'Bookmark not found.'
      });
    }

    bookmarks.splice(index, 1);
    writeJSON(BOOKMARKS_FILE, bookmarks);

    return jsonResponse(res, 200, {
      message: 'Bookmark removed.'
    });
  }

  return false;
}

// ==========================================
// STATIC FILE SERVING
// ==========================================

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json'
};

function publicPath(pathname) {
  let decoded;

  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const clean = decoded.replace(/^\/+/, '');
  const resolved = resolve(FRONTEND_PUBLIC, clean);

  if (
    resolved !== FRONTEND_PUBLIC &&
    !resolved.startsWith(FRONTEND_PUBLIC + sep)
  ) {
    return null;
  }

  return resolved;
}

function serveStatic(req, res, pathname) {
  let filePath = publicPath(pathname);

  if (!filePath) {
    res.writeHead(400, {
      'Content-Type': 'text/plain; charset=utf-8'
    });

    return res.end('Invalid path');
  }

  if (
    pathname === '/' ||
    !existsSync(filePath)
  ) {
    filePath = join(FRONTEND_PUBLIC, 'index.html');
  }

  try {
    const data = readFileSync(filePath);

    const mime =
      MIME_TYPES[extname(filePath).toLowerCase()] ||
      'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Length': data.length,
      'X-Content-Type-Options': 'nosniff'
    });

    return res.end(data);
  } catch {
    res.writeHead(404, {
      'Content-Type': 'text/plain; charset=utf-8'
    });

    return res.end('Not found');
  }
}

// ==========================================
// MAIN SERVER
// ==========================================

const server = createServer(async (req, res) => {
  const url = parse(req.url, true);

  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Methods':
          'GET,POST,PATCH,DELETE,OPTIONS',
        'Access-Control-Allow-Headers':
          'Content-Type,Authorization'
      });

      return res.end();
    }

    if (!url.pathname.startsWith('/api/')) {
      return serveStatic(req, res, url.pathname);
    }

    const authHandled = await handleAuth(req, res, url);

    if (authHandled !== false) {
      return;
    }

    const authUser = getAuthUser(req);

    if (!authUser) {
      return jsonResponse(res, 401, {
        message: 'Missing or invalid authentication token.'
      });
    }

    await handleFolders(req, res, url, authUser);
    if (res.writableEnded) return;

    await handleFiles(req, res, url, authUser);
    if (res.writableEnded) return;

    await handlePurchases(req, res, url, authUser);
    if (res.writableEnded) return;

    handleBookmarks(req, res, url, authUser);
    if (res.writableEnded) return;

    return jsonResponse(res, 404, {
      message: 'API route not found.'
    });

  } catch (error) {
    console.error('API error:', error);

    if (!res.writableEnded && !res.destroyed) {
      return jsonResponse(res, 500, {
        message: 'Internal server error.'
      });
    }
  }
});

// ==========================================
// START SERVER
// ==========================================

server.on('error', error => {
  console.error('Server error:', error);
});

server.listen(PORT, () => {
  console.log('======================================');
  console.log('VELORA backend is running');
  console.log(`URL: http://localhost:${PORT}`);
  console.log(`Frontend: ${FRONTEND_PUBLIC}`);
  console.log(`Data: ${DATA_DIR}`);
  console.log('======================================');
});
