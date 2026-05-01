--
-- PostgreSQL database dump
--

\restrict c2gasu8hq79lnCPRkuaI2azO1ohePufDIHJ6SQfd0ddoXArqIhX6KHEz9BkbK2N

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
-- Name: articles_budgetaires; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.articles_budgetaires (
    id integer NOT NULL,
    code character varying(20) NOT NULL,
    libelle text
);


ALTER TABLE public.articles_budgetaires OWNER TO postgres;

--
-- Name: articles_budgetaires_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.articles_budgetaires_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.articles_budgetaires_id_seq OWNER TO postgres;

--
-- Name: articles_budgetaires_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.articles_budgetaires_id_seq OWNED BY public.articles_budgetaires.id;


--
-- Name: baremes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.baremes (
    id integer NOT NULL,
    type_taxe character varying(20) NOT NULL,
    clef character varying(100) NOT NULL,
    taux numeric(10,3) NOT NULL,
    annee integer NOT NULL
);


ALTER TABLE public.baremes OWNER TO postgres;

--
-- Name: baremes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.baremes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.baremes_id_seq OWNER TO postgres;

--
-- Name: baremes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.baremes_id_seq OWNED BY public.baremes.id;


--
-- Name: conm; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conm (
    id integer NOT NULL,
    local_id integer,
    frequence_semaine integer,
    montant_mensuel numeric(10,3),
    montant_annuel numeric(10,3),
    date_debut date,
    date_fin date,
    annee integer NOT NULL
);


ALTER TABLE public.conm OWNER TO postgres;

--
-- Name: conm_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.conm_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.conm_id_seq OWNER TO postgres;

--
-- Name: conm_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.conm_id_seq OWNED BY public.conm.id;


--
-- Name: locals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.locals (
    id integer NOT NULL,
    nom_commercial character varying(200),
    nom_gerant character varying(200),
    prenom_gerant character varying(200),
    cin_gerant character varying(20),
    telephone character varying(20),
    nom_proprietaire character varying(200),
    adresse text,
    numero_rue character varying(50),
    zone character varying(100),
    activite character varying(200),
    photo_url character varying(500),
    latitude numeric(10,8),
    longitude numeric(11,8),
    matricule_fiscal character varying(50),
    date_creation timestamp without time zone DEFAULT now(),
    actif boolean DEFAULT true
);


ALTER TABLE public.locals OWNER TO postgres;

--
-- Name: locals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.locals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.locals_id_seq OWNER TO postgres;

--
-- Name: locals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.locals_id_seq OWNED BY public.locals.id;


--
-- Name: locations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.locations (
    id integer NOT NULL,
    local_id integer,
    loyer_mensuel numeric(10,3),
    loyer_annuel numeric(10,3),
    date_debut date,
    date_fin date,
    annee integer NOT NULL
);


ALTER TABLE public.locations OWNER TO postgres;

--
-- Name: locations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.locations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.locations_id_seq OWNER TO postgres;

--
-- Name: locations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.locations_id_seq OWNED BY public.locations.id;


--
-- Name: opvp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.opvp (
    id integer NOT NULL,
    local_id integer,
    longueur_m numeric(8,2),
    largeur_m numeric(8,2),
    superficie_m2 numeric(10,2) GENERATED ALWAYS AS ((longueur_m * largeur_m)) STORED,
    taux_reference numeric(10,3),
    montant_annuel numeric(10,3),
    nb_jours integer DEFAULT 365,
    annee integer NOT NULL,
    date_maj timestamp without time zone DEFAULT now()
);


ALTER TABLE public.opvp OWNER TO postgres;

--
-- Name: opvp_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.opvp_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.opvp_id_seq OWNER TO postgres;

--
-- Name: opvp_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.opvp_id_seq OWNED BY public.opvp.id;


--
-- Name: quittances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quittances (
    id integer NOT NULL,
    titre_id integer,
    numero_quittance character varying(50) NOT NULL,
    montant_paye numeric(10,3) NOT NULL,
    mode_paiement character varying(20),
    reference_cheque character varying(100),
    date_paiement timestamp without time zone DEFAULT now(),
    encaisse_par integer,
    annulee boolean DEFAULT false
);


ALTER TABLE public.quittances OWNER TO postgres;

--
-- Name: quittances_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quittances_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.quittances_id_seq OWNER TO postgres;

--
-- Name: quittances_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quittances_id_seq OWNED BY public.quittances.id;


--
-- Name: tcl; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tcl (
    id integer NOT NULL,
    local_id integer,
    superficie_m2 numeric(10,2),
    taux_reference numeric(10,3),
    montant_annuel numeric(10,3),
    annee integer NOT NULL,
    date_maj timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tcl OWNER TO postgres;

--
-- Name: tcl_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tcl_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tcl_id_seq OWNER TO postgres;

--
-- Name: tcl_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tcl_id_seq OWNED BY public.tcl.id;


--
-- Name: titres_perception; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.titres_perception (
    id integer NOT NULL,
    local_id integer,
    type_taxe character varying(20) NOT NULL,
    reference_taxe_id integer,
    article_budgetaire character varying(50),
    montant_annuel numeric(10,3),
    arrieres numeric(10,3) DEFAULT 0,
    montant_total numeric(10,3),
    annee integer NOT NULL,
    statut character varying(20) DEFAULT 'emis'::character varying,
    date_emission timestamp without time zone DEFAULT now(),
    created_by integer
);


ALTER TABLE public.titres_perception OWNER TO postgres;

--
-- Name: titres_perception_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.titres_perception_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.titres_perception_id_seq OWNER TO postgres;

--
-- Name: titres_perception_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.titres_perception_id_seq OWNED BY public.titres_perception.id;


--
-- Name: tp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tp (
    id integer NOT NULL,
    local_id integer,
    type_enseigne character varying(50),
    longueur_m numeric(8,2),
    largeur_m numeric(8,2),
    superficie_m2 numeric(10,2) GENERATED ALWAYS AS ((longueur_m * largeur_m)) STORED,
    taux_reference numeric(10,3),
    montant_annuel numeric(10,3),
    annee integer NOT NULL,
    date_maj timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tp OWNER TO postgres;

--
-- Name: tp_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tp_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tp_id_seq OWNER TO postgres;

--
-- Name: tp_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tp_id_seq OWNED BY public.tp.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    nom character varying(100),
    prenom character varying(100),
    email character varying(200) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(30) NOT NULL,
    articles_autorises text[],
    actif boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: articles_budgetaires id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.articles_budgetaires ALTER COLUMN id SET DEFAULT nextval('public.articles_budgetaires_id_seq'::regclass);


--
-- Name: baremes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.baremes ALTER COLUMN id SET DEFAULT nextval('public.baremes_id_seq'::regclass);


--
-- Name: conm id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conm ALTER COLUMN id SET DEFAULT nextval('public.conm_id_seq'::regclass);


--
-- Name: locals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locals ALTER COLUMN id SET DEFAULT nextval('public.locals_id_seq'::regclass);


--
-- Name: locations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locations ALTER COLUMN id SET DEFAULT nextval('public.locations_id_seq'::regclass);


--
-- Name: opvp id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opvp ALTER COLUMN id SET DEFAULT nextval('public.opvp_id_seq'::regclass);


--
-- Name: quittances id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quittances ALTER COLUMN id SET DEFAULT nextval('public.quittances_id_seq'::regclass);


--
-- Name: tcl id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tcl ALTER COLUMN id SET DEFAULT nextval('public.tcl_id_seq'::regclass);


--
-- Name: titres_perception id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.titres_perception ALTER COLUMN id SET DEFAULT nextval('public.titres_perception_id_seq'::regclass);


--
-- Name: tp id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tp ALTER COLUMN id SET DEFAULT nextval('public.tp_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: articles_budgetaires; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.articles_budgetaires (id, code, libelle) FROM stdin;
1	11-111	TCL — Taxe sur établissements commerciaux et industriels
2	11-112	OPVP — Occupation provisoire de la voie publique
3	11-113	TP — Taxe publicitaire
4	11-114	CONM — Conventions enlèvement ordures non ménagères
5	13-210	Loyers — locaux municipaux
\.


--
-- Data for Name: baremes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.baremes (id, type_taxe, clef, taux, annee) FROM stdin;
1	TCL	default	0.600	2026
2	OPVP	default	2.000	2026
3	TP	enseigne	15.000	2026
4	TP	vitrine	10.000	2026
5	TP	rideau	8.000	2026
6	TP	panneau	20.000	2026
7	OPVP	lk	12.000	2026
8	TCL	default	0.600	2024
9	TCL	default	0.650	2025
10	OPVP	default	2.000	2024
11	OPVP	default	2.100	2025
12	TP	enseigne	15.000	2024
13	TP	enseigne	16.000	2025
14	TP	vitrine	10.000	2024
15	TP	vitrine	11.000	2025
16	TP	rideau	8.000	2024
17	TP	rideau	9.000	2025
18	TP	panneau	20.000	2024
19	TP	panneau	22.000	2025
\.


--
-- Data for Name: conm; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.conm (id, local_id, frequence_semaine, montant_mensuel, montant_annuel, date_debut, date_fin, annee) FROM stdin;
1	3	3	25.000	300.000	2024-01-01	2024-12-31	2024
2	6	2	20.000	240.000	2024-01-01	2024-12-31	2024
3	7	5	40.000	480.000	2024-01-01	2024-12-31	2024
4	9	3	30.000	360.000	2024-01-01	2024-12-31	2024
5	10	2	18.000	216.000	2024-01-01	2024-12-31	2024
6	11	2	22.000	264.000	2024-01-01	2024-12-31	2024
7	3	3	28.000	336.000	2025-01-01	2025-12-31	2025
8	7	5	45.000	540.000	2025-01-01	2025-12-31	2025
9	9	3	33.000	396.000	2025-01-01	2025-12-31	2025
10	14	5	1025.000	12300.000	\N	\N	2026
\.


--
-- Data for Name: locals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.locals (id, nom_commercial, nom_gerant, prenom_gerant, cin_gerant, telephone, nom_proprietaire, adresse, numero_rue, zone, activite, photo_url, latitude, longitude, matricule_fiscal, date_creation, actif) FROM stdin;
1	micro Edition	hamza 	sassi	11832770	95125268	malyen	mahdia-hbira	hiboun	mahdia	service info	/uploads/619b7b3ebfbb6f756c221c9b1f01a51c	\N	\N	1957773Q	2026-04-13 22:57:10.579278	t
2	Épicerie Ennour	Ben Ali	Tarek	09876543	27 345 678	Ben Ali Tarek	Rue Habib Bourguiba	12	Centre	Commerce alimentaire	\N	35.05200000	9.67810000	0123456A	2026-04-13 23:21:29.474783	t
3	Café Carthage	Jlassi	Riadh	08765432	52 111 222	Jlassi Riadh	Rue de la Liberté	5	Centre	Café / restaurant	\N	35.05250000	9.67850000	0234567B	2026-04-13 23:21:29.474783	t
4	Pharmacie du Peuple	Karray	Sonia	07654321	71 222 333	Karray Sonia	Avenue Principale	20	Centre	Pharmacie	\N	35.05300000	9.67900000	0345678C	2026-04-13 23:21:29.474783	t
5	Boulangerie Safa	Ghedira	Ali	06543210	20 333 444	Ghedira Ali	Rue Ibn Khaldoun	3	Centre	Boulangerie-pâtisserie	\N	35.05150000	9.67750000	0456789D	2026-04-13 23:21:29.474783	t
6	Quincaillerie Atlas	Mansouri	Houcine	05432109	55 444 555	Mansouri Houcine	Place du Marché	1	Marché	Quincaillerie	\N	35.05400000	9.68000000	0567890E	2026-04-13 23:21:29.474783	t
7	Boucherie Slim	Ouali	Slim	04321098	98 555 666	Ouali Slim	Place du Marché	7	Marché	Boucherie	\N	35.05420000	9.68020000	0678901F	2026-04-13 23:21:29.474783	t
8	Vêtements Moda	Chebbi	Leila	03210987	21 666 777	Chebbi Leila	Rue du Marché	15	Marché	Vêtements / textile	\N	35.05450000	9.68050000	0789012G	2026-04-13 23:21:29.474783	t
9	Atelier Ben Romdhane	Ben Romdhane	Mondher	02109876	73 777 888	Ben Romdhane Mons.	Zone Industrielle	4	Industrielle	Métallurgie / soudure	\N	35.06000000	9.68500000	0890123H	2026-04-13 23:21:29.474783	t
10	Station Lavage Auto	Riahi	Faouzi	01098765	94 888 999	Riahi Faouzi	Route de Sidi Bouzid	2	Industrielle	Lavage automobile	\N	35.06050000	9.68600000	0901234I	2026-04-13 23:21:29.474783	t
11	Supérette El Amal	Tlili	Mounir	09988776	25 999 000	Tlili Mounir	Cité El Amal	8	Périphérique	Commerce alimentaire	\N	35.04800000	9.67200000	1012345J	2026-04-13 23:21:29.474783	t
12	Coiffure Moderne	Saidi	Ines	08877665	44 010 111	Saidi Ines	Rue des Roses	2	Périphérique	Coiffure	\N	35.04850000	9.67250000	1123456K	2026-04-13 23:21:29.474783	t
13	Garage Fermé	Haj Salem	Noureddine	07766554	33 020 222	Haj Salem Nour.	Route Nationale	30	Industrielle	Réparation automobile	\N	35.06100000	9.68700000	1234567L	2026-04-13 23:21:29.474783	f
14	micro Edition test2	hamza 	sassi	11832770	95125268	malyen	mahdia-hbira	hiboun	mahdia	service info	\N	\N	\N	1957773Q	2026-04-14 00:38:13.393331	t
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.locations (id, local_id, loyer_mensuel, loyer_annuel, date_debut, date_fin, annee) FROM stdin;
1	1	5.000	60.000	\N	\N	2026
2	1	500.000	6000.000	\N	\N	2026
3	2	160.000	1920.000	2025-01-01	2025-12-31	2025
4	2	150.000	1800.000	2024-01-01	2024-12-31	2024
5	12	85.000	1020.000	2025-01-01	2025-12-31	2025
6	12	80.000	960.000	2024-01-01	2024-12-31	2024
7	14	15784.000	189408.000	\N	\N	2026
\.


--
-- Data for Name: opvp; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.opvp (id, local_id, longueur_m, largeur_m, taux_reference, montant_annuel, nb_jours, annee, date_maj) FROM stdin;
1	1	5445.00	561.00	2.000	6109290.000	365	2026	2026-04-13 23:06:56.486637
4	2	3.00	1.50	2.000	9.000	365	2024	2026-04-13 23:21:29.474783
5	3	5.00	2.00	2.000	20.000	365	2024	2026-04-13 23:21:29.474783
6	5	2.00	1.00	2.000	4.000	365	2024	2026-04-13 23:21:29.474783
7	6	4.00	1.50	2.000	12.000	365	2024	2026-04-13 23:21:29.474783
8	7	2.50	1.00	2.000	5.000	365	2024	2026-04-13 23:21:29.474783
9	2	3.00	1.50	2.100	9.450	365	2025	2026-04-13 23:21:29.474783
10	3	5.00	2.00	2.100	21.000	365	2025	2026-04-13 23:21:29.474783
11	6	4.00	1.50	2.100	12.600	365	2025	2026-04-13 23:21:29.474783
12	14	10.00	15.00	2.000	300.000	365	2026	2026-04-14 00:38:34.745153
13	6	0.00	0.00	2.000	0.000	365	2026	2026-04-14 00:39:35.961529
\.


--
-- Data for Name: quittances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quittances (id, titre_id, numero_quittance, montant_paye, mode_paiement, reference_cheque, date_paiement, encaisse_par, annulee) FROM stdin;
1	3	Q2024-00001	36.000	cheque	\N	2026-03-17 23:21:29.474783	3	f
2	4	Q2024-00002	15.000	espece	\N	2026-03-18 23:21:29.474783	3	f
3	7	Q2024-00003	42.000	espece	\N	2026-03-21 23:21:29.474783	3	f
4	8	Q2024-00004	60.000	virement	\N	2026-03-22 23:21:29.474783	3	f
5	11	Q2024-00005	18.000	virement	\N	2026-03-25 23:21:29.474783	3	f
6	12	Q2024-00006	54.000	cheque	\N	2026-03-26 23:21:29.474783	3	f
7	14	Q2024-00007	20.000	virement	\N	2026-03-28 23:21:29.474783	3	f
8	16	Q2024-00008	12.000	espece	\N	2026-03-30 23:21:29.474783	3	f
9	29	Q2024-00009	240.000	virement	\N	2026-04-12 23:21:29.474783	3	f
10	32	Q2024-00010	216.000	virement	\N	2026-03-16 23:21:29.474783	3	f
11	34	Q2024-SPEC01	1800.000	espece	\N	2026-04-08 23:21:29.474783	3	f
12	1	Q2024-ANN01	50.000	espece	\N	2026-02-12 23:21:29.474783	3	t
\.


--
-- Data for Name: tcl; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tcl (id, local_id, superficie_m2, taux_reference, montant_annuel, annee, date_maj) FROM stdin;
1	1	10000.00	0.600	6000.000	2026	2026-04-13 22:57:34.35135
2	2	80.00	0.600	48.000	2024	2026-04-13 23:21:29.474783
3	3	120.00	0.600	72.000	2024	2026-04-13 23:21:29.474783
4	4	60.00	0.600	36.000	2024	2026-04-13 23:21:29.474783
5	5	50.00	0.600	30.000	2024	2026-04-13 23:21:29.474783
6	6	90.00	0.600	54.000	2024	2026-04-13 23:21:29.474783
7	7	45.00	0.600	27.000	2024	2026-04-13 23:21:29.474783
8	8	70.00	0.600	42.000	2024	2026-04-13 23:21:29.474783
9	9	200.00	0.600	120.000	2024	2026-04-13 23:21:29.474783
10	10	150.00	0.600	90.000	2024	2026-04-13 23:21:29.474783
11	11	100.00	0.600	60.000	2024	2026-04-13 23:21:29.474783
12	12	30.00	0.600	18.000	2024	2026-04-13 23:21:29.474783
13	13	180.00	0.600	108.000	2024	2026-04-13 23:21:29.474783
14	2	80.00	0.650	52.000	2025	2026-04-13 23:21:29.474783
15	3	120.00	0.650	78.000	2025	2026-04-13 23:21:29.474783
16	4	60.00	0.650	39.000	2025	2026-04-13 23:21:29.474783
17	5	50.00	0.650	32.500	2025	2026-04-13 23:21:29.474783
18	6	90.00	0.650	58.500	2025	2026-04-13 23:21:29.474783
19	7	45.00	0.650	29.250	2025	2026-04-13 23:21:29.474783
20	8	70.00	0.650	45.500	2025	2026-04-13 23:21:29.474783
21	9	200.00	0.650	130.000	2025	2026-04-13 23:21:29.474783
22	10	150.00	0.650	97.500	2025	2026-04-13 23:21:29.474783
23	11	100.00	0.650	65.000	2025	2026-04-13 23:21:29.474783
24	12	30.00	0.650	19.500	2025	2026-04-13 23:21:29.474783
25	14	12100.00	0.600	7260.000	2026	2026-04-14 00:38:26.772958
26	10	0.00	0.600	0.000	2026	2026-04-14 00:39:22.480977
\.


--
-- Data for Name: titres_perception; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.titres_perception (id, local_id, type_taxe, reference_taxe_id, article_budgetaire, montant_annuel, arrieres, montant_total, annee, statut, date_emission, created_by) FROM stdin;
1	2	TCL	\N	11-111	48.000	0.000	48.000	2024	emis	2026-04-13 23:21:29.474783	1
2	3	TCL	\N	11-111	72.000	0.000	72.000	2024	emis	2026-04-13 23:21:29.474783	1
5	6	TCL	\N	11-111	54.000	0.000	54.000	2024	emis	2026-04-13 23:21:29.474783	1
6	7	TCL	\N	11-111	27.000	0.000	27.000	2024	emis	2026-04-13 23:21:29.474783	1
9	10	TCL	\N	11-111	90.000	0.000	90.000	2024	emis	2026-04-13 23:21:29.474783	1
10	11	TCL	\N	11-111	60.000	0.000	60.000	2024	emis	2026-04-13 23:21:29.474783	1
13	2	OPVP	\N	11-112	9.000	0.000	9.000	2024	emis	2026-04-13 23:21:29.474783	1
15	5	OPVP	\N	11-112	4.000	0.000	4.000	2024	emis	2026-04-13 23:21:29.474783	1
17	7	OPVP	\N	11-112	5.000	0.000	5.000	2024	emis	2026-04-13 23:21:29.474783	1
18	2	TP	\N	11-113	15.000	0.000	15.000	2024	emis	2026-04-13 23:21:29.474783	1
19	3	TP	\N	11-113	60.000	0.000	60.000	2024	emis	2026-04-13 23:21:29.474783	1
20	4	TP	\N	11-113	52.500	0.000	52.500	2024	emis	2026-04-13 23:21:29.474783	1
21	5	TP	\N	11-113	24.000	0.000	24.000	2024	emis	2026-04-13 23:21:29.474783	1
22	6	TP	\N	11-113	88.000	0.000	88.000	2024	emis	2026-04-13 23:21:29.474783	1
23	8	TP	\N	11-113	105.000	0.000	105.000	2024	emis	2026-04-13 23:21:29.474783	1
24	9	TP	\N	11-113	22.500	0.000	22.500	2024	emis	2026-04-13 23:21:29.474783	1
25	10	TP	\N	11-113	160.000	0.000	160.000	2024	emis	2026-04-13 23:21:29.474783	1
26	11	TP	\N	11-113	18.000	0.000	18.000	2024	emis	2026-04-13 23:21:29.474783	1
27	12	TP	\N	11-113	9.000	0.000	9.000	2024	emis	2026-04-13 23:21:29.474783	1
28	3	CONM	\N	11-114	300.000	0.000	300.000	2024	emis	2026-04-13 23:21:29.474783	1
30	7	CONM	\N	11-114	480.000	0.000	480.000	2024	emis	2026-04-13 23:21:29.474783	1
31	9	CONM	\N	11-114	360.000	0.000	360.000	2024	emis	2026-04-13 23:21:29.474783	1
33	11	CONM	\N	11-114	264.000	0.000	264.000	2024	emis	2026-04-13 23:21:29.474783	1
35	12	LOCATION	\N	13-210	960.000	0.000	960.000	2024	emis	2026-04-13 23:21:29.474783	1
36	2	TCL	\N	11-111	52.000	48.000	100.000	2025	emis	2026-04-13 23:21:29.474783	1
37	3	TCL	\N	11-111	78.000	72.000	150.000	2025	emis	2026-04-13 23:21:29.474783	1
38	4	TCL	\N	11-111	39.000	0.000	39.000	2025	emis	2026-04-13 23:21:29.474783	1
39	5	TCL	\N	11-111	32.500	30.000	62.500	2025	emis	2026-04-13 23:21:29.474783	1
40	6	TCL	\N	11-111	58.500	54.000	112.500	2025	emis	2026-04-13 23:21:29.474783	1
41	7	TCL	\N	11-111	29.250	27.000	56.250	2025	emis	2026-04-13 23:21:29.474783	1
42	8	TCL	\N	11-111	45.500	0.000	45.500	2025	emis	2026-04-13 23:21:29.474783	1
43	9	TCL	\N	11-111	130.000	120.000	250.000	2025	emis	2026-04-13 23:21:29.474783	1
44	10	TCL	\N	11-111	97.500	90.000	187.500	2025	emis	2026-04-13 23:21:29.474783	1
45	11	TCL	\N	11-111	65.000	60.000	125.000	2025	emis	2026-04-13 23:21:29.474783	1
46	12	TCL	\N	11-111	19.500	0.000	19.500	2025	emis	2026-04-13 23:21:29.474783	1
3	4	TCL	\N	11-111	36.000	0.000	36.000	2024	paye	2026-04-13 23:21:29.474783	1
7	8	TCL	\N	11-111	42.000	0.000	42.000	2024	paye	2026-04-13 23:21:29.474783	1
11	12	TCL	\N	11-111	18.000	0.000	18.000	2024	paye	2026-04-13 23:21:29.474783	1
14	3	OPVP	\N	11-112	20.000	0.000	20.000	2024	paye	2026-04-13 23:21:29.474783	1
16	6	OPVP	\N	11-112	12.000	0.000	12.000	2024	paye	2026-04-13 23:21:29.474783	1
29	6	CONM	\N	11-114	240.000	0.000	240.000	2024	paye	2026-04-13 23:21:29.474783	1
32	10	CONM	\N	11-114	216.000	0.000	216.000	2024	paye	2026-04-13 23:21:29.474783	1
34	2	LOCATION	\N	13-210	1800.000	0.000	1800.000	2024	paye	2026-04-13 23:21:29.474783	1
4	5	TCL	\N	11-111	30.000	0.000	30.000	2024	partiel	2026-04-13 23:21:29.474783	1
8	9	TCL	\N	11-111	120.000	0.000	120.000	2024	partiel	2026-04-13 23:21:29.474783	1
12	13	TCL	\N	11-111	108.000	0.000	108.000	2024	partiel	2026-04-13 23:21:29.474783	1
\.


--
-- Data for Name: tp; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tp (id, local_id, type_enseigne, longueur_m, largeur_m, taux_reference, montant_annuel, annee, date_maj) FROM stdin;
1	1	enseigne	5.00	4.00	15.000	300.000	2026	2026-04-13 22:58:11.215991
2	1	rideau	5.00	4.00	8.000	160.000	2026	2026-04-13 22:58:30.171975
3	2	enseigne	2.00	0.50	15.000	15.000	2024	2026-04-13 23:21:29.474783
4	3	vitrine	2.00	1.20	10.000	24.000	2024	2026-04-13 23:21:29.474783
5	3	enseigne	3.00	0.80	15.000	36.000	2024	2026-04-13 23:21:29.474783
6	4	vitrine	3.00	1.00	10.000	30.000	2024	2026-04-13 23:21:29.474783
7	4	enseigne	2.50	0.60	15.000	22.500	2024	2026-04-13 23:21:29.474783
8	5	rideau	1.50	2.00	8.000	24.000	2024	2026-04-13 23:21:29.474783
9	6	panneau	2.00	1.00	20.000	40.000	2024	2026-04-13 23:21:29.474783
10	6	enseigne	4.00	0.80	15.000	48.000	2024	2026-04-13 23:21:29.474783
11	8	vitrine	4.00	1.50	10.000	60.000	2024	2026-04-13 23:21:29.474783
12	8	enseigne	3.00	1.00	15.000	45.000	2024	2026-04-13 23:21:29.474783
13	9	enseigne	3.00	0.50	15.000	22.500	2024	2026-04-13 23:21:29.474783
14	10	panneau	4.00	2.00	20.000	160.000	2024	2026-04-13 23:21:29.474783
15	11	enseigne	2.00	0.60	15.000	18.000	2024	2026-04-13 23:21:29.474783
16	12	enseigne	1.50	0.40	15.000	9.000	2024	2026-04-13 23:21:29.474783
17	2	enseigne	2.00	0.50	16.000	16.000	2025	2026-04-13 23:21:29.474783
18	3	vitrine	2.00	1.20	11.000	26.400	2025	2026-04-13 23:21:29.474783
19	3	enseigne	3.00	0.80	16.000	38.400	2025	2026-04-13 23:21:29.474783
20	4	enseigne	2.50	0.60	16.000	24.000	2025	2026-04-13 23:21:29.474783
21	6	panneau	2.00	1.00	22.000	44.000	2025	2026-04-13 23:21:29.474783
22	8	enseigne	3.00	1.00	16.000	48.000	2025	2026-04-13 23:21:29.474783
23	10	panneau	4.00	2.00	22.000	176.000	2025	2026-04-13 23:21:29.474783
24	14	rideau	10.00	100.00	8.000	8000.000	2026	2026-04-14 00:38:44.819998
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, nom, prenom, email, password_hash, role, articles_autorises, actif, created_at) FROM stdin;
1	Admin	Commune	admin@haffouz.tn	$2a$10$3uQg1a6LQM0XcceXMc4ar.b1kKJcOm1SVSN2eyw6R61IJHFwQtFMu	admin	\N	t	2026-04-13 22:52:28.491084
6	Chouikha	Khaled	inactive@haffouz.tn	$2a$12$nLCd0eU20QQCno4RVSXWdenwwUB60cNn5l0THQbBaDrTAuMe4/40G	agent_saisie	\N	f	2026-04-13 23:21:29.474783
5	Ferchichi	Nadia	agent2@haffouz.tn	$2a$12$nLCd0eU20QQCno4RVSXWdenwwUB60cNn5l0THQbBaDrTAuMe4/40G	agent_saisie	\N	t	2026-04-13 23:21:29.474783
2	Trabelsi	Mohamed	agent1@haffouz.tn	$2a$12$nLCd0eU20QQCno4RVSXWdenwwUB60cNn5l0THQbBaDrTAuMe4/40G	agent_saisie	\N	t	2026-04-13 23:21:29.474783
4	Hamdi	Sami	super@haffouz.tn	$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe	superviseur	\N	t	2026-04-13 23:21:29.474783
3	Bouzid	Amira	receveur@haffouz.tn	$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe	receveur	\N	t	2026-04-13 23:21:29.474783
\.


--
-- Name: articles_budgetaires_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.articles_budgetaires_id_seq', 5, true);


--
-- Name: baremes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.baremes_id_seq', 19, true);


--
-- Name: conm_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.conm_id_seq', 10, true);


--
-- Name: locals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.locals_id_seq', 14, true);


--
-- Name: locations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.locations_id_seq', 7, true);


--
-- Name: opvp_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.opvp_id_seq', 13, true);


--
-- Name: quittances_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.quittances_id_seq', 12, true);


--
-- Name: tcl_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tcl_id_seq', 26, true);


--
-- Name: titres_perception_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.titres_perception_id_seq', 46, true);


--
-- Name: tp_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tp_id_seq', 24, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 6, true);


--
-- Name: articles_budgetaires articles_budgetaires_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.articles_budgetaires
    ADD CONSTRAINT articles_budgetaires_code_key UNIQUE (code);


--
-- Name: articles_budgetaires articles_budgetaires_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.articles_budgetaires
    ADD CONSTRAINT articles_budgetaires_pkey PRIMARY KEY (id);


--
-- Name: baremes baremes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.baremes
    ADD CONSTRAINT baremes_pkey PRIMARY KEY (id);


--
-- Name: baremes baremes_type_taxe_clef_annee_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.baremes
    ADD CONSTRAINT baremes_type_taxe_clef_annee_key UNIQUE (type_taxe, clef, annee);


--
-- Name: conm conm_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conm
    ADD CONSTRAINT conm_pkey PRIMARY KEY (id);


--
-- Name: locals locals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locals
    ADD CONSTRAINT locals_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: opvp opvp_local_id_annee_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opvp
    ADD CONSTRAINT opvp_local_id_annee_key UNIQUE (local_id, annee);


--
-- Name: opvp opvp_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opvp
    ADD CONSTRAINT opvp_pkey PRIMARY KEY (id);


--
-- Name: quittances quittances_numero_quittance_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quittances
    ADD CONSTRAINT quittances_numero_quittance_key UNIQUE (numero_quittance);


--
-- Name: quittances quittances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quittances
    ADD CONSTRAINT quittances_pkey PRIMARY KEY (id);


--
-- Name: tcl tcl_local_id_annee_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tcl
    ADD CONSTRAINT tcl_local_id_annee_key UNIQUE (local_id, annee);


--
-- Name: tcl tcl_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tcl
    ADD CONSTRAINT tcl_pkey PRIMARY KEY (id);


--
-- Name: titres_perception titres_perception_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.titres_perception
    ADD CONSTRAINT titres_perception_pkey PRIMARY KEY (id);


--
-- Name: tp tp_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tp
    ADD CONSTRAINT tp_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_locals_actif; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_locals_actif ON public.locals USING btree (actif);


--
-- Name: idx_locals_activite; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_locals_activite ON public.locals USING btree (activite);


--
-- Name: idx_locals_zone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_locals_zone ON public.locals USING btree (zone);


--
-- Name: idx_titres_annee; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_titres_annee ON public.titres_perception USING btree (annee);


--
-- Name: idx_titres_statut; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_titres_statut ON public.titres_perception USING btree (statut);


--
-- Name: conm conm_local_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conm
    ADD CONSTRAINT conm_local_id_fkey FOREIGN KEY (local_id) REFERENCES public.locals(id) ON DELETE CASCADE;


--
-- Name: locations locations_local_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_local_id_fkey FOREIGN KEY (local_id) REFERENCES public.locals(id) ON DELETE CASCADE;


--
-- Name: opvp opvp_local_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.opvp
    ADD CONSTRAINT opvp_local_id_fkey FOREIGN KEY (local_id) REFERENCES public.locals(id) ON DELETE CASCADE;


--
-- Name: quittances quittances_encaisse_par_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quittances
    ADD CONSTRAINT quittances_encaisse_par_fkey FOREIGN KEY (encaisse_par) REFERENCES public.users(id);


--
-- Name: quittances quittances_titre_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quittances
    ADD CONSTRAINT quittances_titre_id_fkey FOREIGN KEY (titre_id) REFERENCES public.titres_perception(id) ON DELETE CASCADE;


--
-- Name: tcl tcl_local_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tcl
    ADD CONSTRAINT tcl_local_id_fkey FOREIGN KEY (local_id) REFERENCES public.locals(id) ON DELETE CASCADE;


--
-- Name: titres_perception titres_perception_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.titres_perception
    ADD CONSTRAINT titres_perception_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: titres_perception titres_perception_local_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.titres_perception
    ADD CONSTRAINT titres_perception_local_id_fkey FOREIGN KEY (local_id) REFERENCES public.locals(id) ON DELETE CASCADE;


--
-- Name: tp tp_local_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tp
    ADD CONSTRAINT tp_local_id_fkey FOREIGN KEY (local_id) REFERENCES public.locals(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict c2gasu8hq79lnCPRkuaI2azO1ohePufDIHJ6SQfd0ddoXArqIhX6KHEz9BkbK2N

