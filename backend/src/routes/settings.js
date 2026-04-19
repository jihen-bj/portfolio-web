const router  = require('express').Router();
const { pool } = require('../config/database');
const auth     = require('../middleware/auth');
// On récupère spécifiquement uploadProfile depuis ton middleware
const { uploadProfile } = require('../middleware/upload'); 

// GET /api/settings — public (récupérer tout le contenu)
router.get('/', async (req, res) => {
  try {
    const r = await pool.query('SELECT key, value FROM site_settings');
    const map = {};
    r.rows.forEach(row => { map[row.key] = row.value; });
    res.json(map);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// PUT /api/settings — Mise à jour du texte ET de l'image de profil
// On utilise uploadProfile.single pour enregistrer dans le dossier /uploads/profile
router.put('/', auth, uploadProfile.single('profile_image'), async (req, res) => {
  try {
    const updates = req.body; 
    
    // 1. Si une image a été envoyée, on enregistre le chemin correct (dossier profile)
    if (req.file) {
      updates.profile_image = `/uploads/profile/${req.file.filename}`; 
    }

    // 2. On boucle pour mettre à jour chaque clé (title, bio, profile_image, etc.)
    for (const [key, value] of Object.entries(updates)) {
      await pool.query(
        `INSERT INTO site_settings (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
        [key, value]
      );
    }
    
    res.json({ 
      message: 'Settings updated successfully', 
      profile_image: updates.profile_image 
    });
  } catch (e) { 
    console.error("Erreur lors de la mise à jour des settings:", e);
    res.status(500).json({ error: e.message }); 
  }
});

module.exports = router;