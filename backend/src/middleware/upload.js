const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

function makeStorage(folder) {
  const dir = path.join(__dirname, '..', 'uploads', folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return multer.diskStorage({
    destination: (_, __, cb) => cb(null, dir),
    filename:    (_, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random()*1e6) + path.extname(file.originalname))
  });
}

const allowed = /jpeg|jpg|png|gif|webp|pdf|doc|docx/;
function fileFilter(_, file, cb) {
  const ok = allowed.test(path.extname(file.originalname).toLowerCase());
  ok ? cb(null, true) : cb(new Error('File type not allowed'));
}

// Configuration pour les projets
const uploadProject     = multer({ storage: makeStorage('projects'),     fileFilter, limits:{ fileSize: 20*1024*1024 } });

// Configuration pour les certificats
const uploadCertificate = multer({ storage: makeStorage('certificates'), fileFilter, limits:{ fileSize: 20*1024*1024 } });

// NOUVEAU : Configuration spécifique pour la photo de profil
const uploadProfile     = multer({ storage: makeStorage('profile'),      fileFilter, limits:{ fileSize: 5*1024*1024 } });

module.exports = { uploadProject, uploadCertificate, uploadProfile };