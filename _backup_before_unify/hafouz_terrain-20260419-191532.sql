--
-- PostgreSQL database dump
--

\restrict PFzuBEgg85phl7AuVFww45LU5s0NOiqsRCukJWkQaFgY3gddSO0qwORt7YM7AcY

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: recensement_locaux; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.recensement_locaux (
    id integer NOT NULL,
    session_id integer,
    client_uuid character varying(50),
    nom_commercial character varying(200),
    nom_gerant character varying(200),
    prenom_gerant character varying(200),
    cin_gerant character varying(20),
    telephone character varying(20),
    nom_proprietaire character varying(200),
    matricule_fiscal character varying(50),
    adresse text,
    zone character varying(100),
    activite character varying(200),
    photo_url character varying(500),
    latitude numeric(10,8),
    longitude numeric(11,8),
    superficie_tcl numeric(10,2),
    opvp_longueur numeric(8,2),
    opvp_largeur numeric(8,2),
    tp_items jsonb DEFAULT '[]'::jsonb,
    montant_tcl_estime numeric(10,3) DEFAULT 0,
    montant_opvp_estime numeric(10,3) DEFAULT 0,
    montant_tp_estime numeric(10,3) DEFAULT 0,
    montant_total_estime numeric(10,3) GENERATED ALWAYS AS (((COALESCE(montant_tcl_estime, (0)::numeric) + COALESCE(montant_opvp_estime, (0)::numeric)) + COALESCE(montant_tp_estime, (0)::numeric))) STORED,
    synced_to_taxes boolean DEFAULT false,
    taxes_local_id integer,
    synced_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.recensement_locaux OWNER TO postgres;

--
-- Name: recensement_locaux_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.recensement_locaux_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.recensement_locaux_id_seq OWNER TO postgres;

--
-- Name: recensement_locaux_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.recensement_locaux_id_seq OWNED BY public.recensement_locaux.id;


--
-- Name: recensement_sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.recensement_sessions (
    id integer NOT NULL,
    agent_id integer,
    zone character varying(100),
    libelle character varying(200),
    date_debut timestamp without time zone DEFAULT now(),
    date_fin timestamp without time zone,
    statut character varying(20) DEFAULT 'en_cours'::character varying
);


ALTER TABLE public.recensement_sessions OWNER TO postgres;

--
-- Name: recensement_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.recensement_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.recensement_sessions_id_seq OWNER TO postgres;

--
-- Name: recensement_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.recensement_sessions_id_seq OWNED BY public.recensement_sessions.id;


--
-- Name: terrain_baremes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.terrain_baremes (
    id integer NOT NULL,
    type_taxe character varying(20),
    clef character varying(50),
    taux numeric(10,3),
    annee integer,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.terrain_baremes OWNER TO postgres;

--
-- Name: terrain_baremes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.terrain_baremes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.terrain_baremes_id_seq OWNER TO postgres;

--
-- Name: terrain_baremes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.terrain_baremes_id_seq OWNED BY public.terrain_baremes.id;


--
-- Name: terrain_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.terrain_users (
    id integer NOT NULL,
    nom character varying(100),
    prenom character varying(100),
    email character varying(200),
    password_hash character varying(255),
    role character varying(30) DEFAULT 'agent_terrain'::character varying,
    zone_assignee character varying(100),
    actif boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.terrain_users OWNER TO postgres;

--
-- Name: terrain_users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.terrain_users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.terrain_users_id_seq OWNER TO postgres;

--
-- Name: terrain_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.terrain_users_id_seq OWNED BY public.terrain_users.id;


--
-- Name: recensement_locaux id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recensement_locaux ALTER COLUMN id SET DEFAULT nextval('public.recensement_locaux_id_seq'::regclass);


--
-- Name: recensement_sessions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recensement_sessions ALTER COLUMN id SET DEFAULT nextval('public.recensement_sessions_id_seq'::regclass);


--
-- Name: terrain_baremes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terrain_baremes ALTER COLUMN id SET DEFAULT nextval('public.terrain_baremes_id_seq'::regclass);


--
-- Name: terrain_users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terrain_users ALTER COLUMN id SET DEFAULT nextval('public.terrain_users_id_seq'::regclass);


--
-- Data for Name: recensement_locaux; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.recensement_locaux (id, session_id, client_uuid, nom_commercial, nom_gerant, prenom_gerant, cin_gerant, telephone, nom_proprietaire, matricule_fiscal, adresse, zone, activite, photo_url, latitude, longitude, superficie_tcl, opvp_longueur, opvp_largeur, tp_items, montant_tcl_estime, montant_opvp_estime, montant_tp_estime, synced_to_taxes, taxes_local_id, synced_at, created_at) FROM stdin;
1	1	seed-uuid-1	Boulangerie El Amel	Ben Ali	Mohamed	12345678	20111222	\N	\N	Av. Habib Bourguiba	Centre-ville	Boulangerie	\N	35.18200000	9.36500000	45.00	3.00	1.20	[{"type": "enseigne", "largeur": 0.8, "longueur": 2.5}]	36.000	5.400	24.000	f	\N	\N	2026-04-18 07:03:44.963746
2	1	seed-uuid-2	Pharmacie Centrale	Trabelsi	Leila	87654321	20333444	\N	\N	Rue de la République	Centre-ville	Pharmacie	\N	35.18250000	9.36600000	60.00	0.00	0.00	[{"type": "enseigne", "largeur": 1.0, "longueur": 3.0}, {"type": "vitrine", "largeur": 2.0, "longueur": 4.0}]	48.000	0.000	100.000	f	\N	\N	2026-04-18 07:03:44.963746
3	1	seed-uuid-3	Café des Sports	Marzouki	Walid	11223344	20555666	\N	\N	Place du 7 Novembre	Centre-ville	Café	\N	35.18300000	9.36700000	30.00	4.00	2.00	[{"type": "rideau", "largeur": 0.5, "longueur": 5.0}]	24.000	12.000	12.500	f	\N	\N	2026-04-18 07:03:44.963746
4	3	uuid-mo3vsrl0-jxgi7wt6	hamza sassi	aa	aa	1111	95125268	azeazd	1111ghjgh	mahdia	gabas	Artisan	\N	35.51932500	11.03603050	242.00	42.00	22.00	[{"type": "vitrine", "largeur": "2", "longueur": "22"}]	193.600	1386.000	352.000	f	\N	\N	2026-04-18 07:14:26.00659
\.


--
-- Data for Name: recensement_sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.recensement_sessions (id, agent_id, zone, libelle, date_debut, date_fin, statut) FROM stdin;
1	2	Centre-ville	Tournée démo — Centre-ville	2026-04-18 07:03:44.963746	\N	en_cours
2	5	gabas	Tournée 18/04/2026	2026-04-18 07:10:35.140976	\N	en_cours
3	2	Centre-ville	Tournée 18/04/2026	2026-04-18 07:13:14.815125	\N	en_cours
\.


--
-- Data for Name: terrain_baremes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.terrain_baremes (id, type_taxe, clef, taux, annee, updated_at) FROM stdin;
1	TCL	default	0.800	2026	2026-04-18 07:03:35.799772
2	OPVP	default	1.500	2026	2026-04-18 07:03:35.803161
3	TP	enseigne	12.000	2026	2026-04-18 07:03:35.803997
4	TP	vitrine	8.000	2026	2026-04-18 07:03:35.80476
5	TP	rideau	5.000	2026	2026-04-18 07:03:35.805607
6	TP	panneau	15.000	2026	2026-04-18 07:03:35.806359
\.


--
-- Data for Name: terrain_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.terrain_users (id, nom, prenom, email, password_hash, role, zone_assignee, actif, created_at) FROM stdin;
1	Admin	Terrain	admin@haffouz.tn	$2a$10$/jVgPWJ1FMXUywi4MtC4OOpHZ8FM898sB7S1pGuLJab03QS7C5CKW	admin	\N	t	2026-04-18 07:03:35.793744
2	Sfar	Youssef	agent1@haffouz.tn	$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe	agent_terrain	Centre-ville	t	2026-04-18 07:03:44.961004
3	Baccouche	Mariem	agent2@haffouz.tn	$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe	agent_terrain	Zone industrielle	t	2026-04-18 07:03:44.961004
4	Mejri	Khaled	agent3@haffouz.tn	$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe	agent_terrain	Quartier Nord	t	2026-04-18 07:03:44.961004
5	Gharbi	Nadia	superviseur@haffouz.tn	$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe	superviseur_terrain	\N	t	2026-04-18 07:03:44.961004
\.


--
-- Name: recensement_locaux_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.recensement_locaux_id_seq', 4, true);


--
-- Name: recensement_sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.recensement_sessions_id_seq', 3, true);


--
-- Name: terrain_baremes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.terrain_baremes_id_seq', 6, true);


--
-- Name: terrain_users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.terrain_users_id_seq', 5, true);


--
-- Name: recensement_locaux recensement_locaux_client_uuid_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recensement_locaux
    ADD CONSTRAINT recensement_locaux_client_uuid_key UNIQUE (client_uuid);


--
-- Name: recensement_locaux recensement_locaux_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recensement_locaux
    ADD CONSTRAINT recensement_locaux_pkey PRIMARY KEY (id);


--
-- Name: recensement_sessions recensement_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recensement_sessions
    ADD CONSTRAINT recensement_sessions_pkey PRIMARY KEY (id);


--
-- Name: terrain_baremes terrain_baremes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terrain_baremes
    ADD CONSTRAINT terrain_baremes_pkey PRIMARY KEY (id);


--
-- Name: terrain_baremes terrain_baremes_type_taxe_clef_annee_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terrain_baremes
    ADD CONSTRAINT terrain_baremes_type_taxe_clef_annee_key UNIQUE (type_taxe, clef, annee);


--
-- Name: terrain_users terrain_users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terrain_users
    ADD CONSTRAINT terrain_users_email_key UNIQUE (email);


--
-- Name: terrain_users terrain_users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terrain_users
    ADD CONSTRAINT terrain_users_pkey PRIMARY KEY (id);


--
-- Name: idx_recensement_locaux_session; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_recensement_locaux_session ON public.recensement_locaux USING btree (session_id);


--
-- Name: idx_recensement_locaux_zone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_recensement_locaux_zone ON public.recensement_locaux USING btree (zone);


--
-- Name: idx_recensement_sessions_agent; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_recensement_sessions_agent ON public.recensement_sessions USING btree (agent_id);


--
-- Name: recensement_locaux recensement_locaux_session_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recensement_locaux
    ADD CONSTRAINT recensement_locaux_session_id_fkey FOREIGN KEY (session_id) REFERENCES public.recensement_sessions(id) ON DELETE CASCADE;


--
-- Name: recensement_sessions recensement_sessions_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recensement_sessions
    ADD CONSTRAINT recensement_sessions_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.terrain_users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict PFzuBEgg85phl7AuVFww45LU5s0NOiqsRCukJWkQaFgY3gddSO0qwORt7YM7AcY

