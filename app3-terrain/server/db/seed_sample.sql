-- =============================================================
-- SAMPLE DATA — App #3 Terrain PWA
-- Run AFTER:  npm run migrate
-- psql -d hafouz_terrain -f seed_sample.sql
-- =============================================================

-- Extra users (password = test1234 for all — bcrypt hash)
INSERT INTO terrain_users (nom, prenom, email, password_hash, role, zone_assignee, actif) VALUES
  ('Sfar',      'Youssef',  'agent1@haffouz.tn',    '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'agent_terrain',       'Centre-ville', TRUE),
  ('Baccouche', 'Mariem',   'agent2@haffouz.tn',    '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'agent_terrain',       'Zone industrielle', TRUE),
  ('Mejri',     'Khaled',   'agent3@haffouz.tn',    '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'agent_terrain',       'Quartier Nord', TRUE),
  ('Gharbi',    'Nadia',    'superviseur@haffouz.tn','$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'superviseur_terrain', NULL, TRUE)
ON CONFLICT (email) DO NOTHING;

-- Sample session + 3 locaux for agent1
DO $$
DECLARE
  uid INT;
  sid INT;
BEGIN
  SELECT id INTO uid FROM terrain_users WHERE email = 'agent1@haffouz.tn';
  IF uid IS NULL THEN RETURN; END IF;

  INSERT INTO recensement_sessions (agent_id, zone, libelle, statut)
  VALUES (uid, 'Centre-ville', 'Tournée démo — Centre-ville', 'en_cours')
  RETURNING id INTO sid;

  INSERT INTO recensement_locaux
    (session_id, client_uuid, nom_commercial, nom_gerant, prenom_gerant, cin_gerant, telephone,
     adresse, zone, activite, latitude, longitude,
     superficie_tcl, opvp_longueur, opvp_largeur, tp_items,
     montant_tcl_estime, montant_opvp_estime, montant_tp_estime)
  VALUES
    (sid, 'seed-uuid-1', 'Boulangerie El Amel', 'Ben Ali',  'Mohamed', '12345678', '20111222',
     'Av. Habib Bourguiba', 'Centre-ville', 'Boulangerie', 35.18200, 9.36500,
     45.00, 3.00, 1.20, '[{"type":"enseigne","longueur":2.5,"largeur":0.8}]'::jsonb,
     36.000, 5.400, 24.000),
    (sid, 'seed-uuid-2', 'Pharmacie Centrale', 'Trabelsi', 'Leila',  '87654321', '20333444',
     'Rue de la République', 'Centre-ville', 'Pharmacie', 35.18250, 9.36600,
     60.00, 0, 0, '[{"type":"enseigne","longueur":3.0,"largeur":1.0},{"type":"vitrine","longueur":4.0,"largeur":2.0}]'::jsonb,
     48.000, 0, 100.000),
    (sid, 'seed-uuid-3', 'Café des Sports', 'Marzouki', 'Walid',   '11223344', '20555666',
     'Place du 7 Novembre', 'Centre-ville', 'Café', 35.18300, 9.36700,
     30.00, 4.00, 2.00, '[{"type":"rideau","longueur":5.0,"largeur":0.5}]'::jsonb,
     24.000, 12.000, 12.500);
END $$;
