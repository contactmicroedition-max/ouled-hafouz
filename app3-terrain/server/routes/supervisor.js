const router = require('express').Router();
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

// All supervisor routes require elevated role
router.use(authRequired, requireRole('superviseur_terrain', 'admin'));

// GET /api/terrain/supervisor/stats — overview of all agents
router.get('/stats', async (_req, res) => {
  const { rows: agents } = await db.query(
    `SELECT u.id, u.nom, u.prenom, u.email, u.zone_assignee,
            COUNT(DISTINCT s.id)                                          AS nb_sessions,
            COUNT(DISTINCT s.id) FILTER (WHERE s.statut = 'en_cours')     AS nb_sessions_ouvertes,
            COUNT(l.id)                                                    AS nb_locaux,
            COUNT(l.id) FILTER (WHERE l.created_at::date = CURRENT_DATE)  AS nb_locaux_aujourdhui,
            COALESCE(SUM(l.montant_total_estime),0)                        AS total_estime
       FROM terrain_users u
  LEFT JOIN recensement_sessions s ON s.agent_id = u.id
  LEFT JOIN recensement_locaux l    ON l.session_id = s.id
      WHERE u.role = 'agent_terrain' AND u.actif
   GROUP BY u.id
   ORDER BY nb_locaux_aujourdhui DESC, u.nom`
  );

  const { rows: recent } = await db.query(
    `SELECT l.id, l.nom_commercial, l.zone, l.activite,
            l.latitude, l.longitude, l.created_at,
            l.montant_total_estime,
            u.nom AS agent_nom, u.prenom AS agent_prenom
       FROM recensement_locaux l
       JOIN recensement_sessions s ON s.id = l.session_id
       JOIN terrain_users u        ON u.id = s.agent_id
      ORDER BY l.created_at DESC
      LIMIT 50`
  );

  const { rows: totals } = await db.query(
    `SELECT COUNT(*) AS total,
            COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE) AS today,
            COUNT(*) FILTER (WHERE synced_to_taxes = FALSE)          AS not_synced,
            COALESCE(SUM(montant_total_estime),0)                    AS total_estime
       FROM recensement_locaux`
  );

  res.json({ agents, recent, totals: totals[0] });
});

// GET /api/terrain/supervisor/map — points for the map view
router.get('/map', async (_req, res) => {
  const { rows } = await db.query(
    `SELECT l.id, l.nom_commercial, l.activite, l.zone,
            l.latitude, l.longitude, l.montant_total_estime,
            u.nom AS agent_nom
       FROM recensement_locaux l
       JOIN recensement_sessions s ON s.id = l.session_id
       JOIN terrain_users u        ON u.id = s.agent_id
      WHERE l.latitude IS NOT NULL AND l.longitude IS NOT NULL
      ORDER BY l.created_at DESC
      LIMIT 1000`
  );
  res.json(rows);
});

module.exports = router;
