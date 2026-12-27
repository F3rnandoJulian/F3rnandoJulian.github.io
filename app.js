/* ==========================================================================
   app.js — Interactive Portfolio Logic (Zero external dependencies)
   - Dark / Light Theme Toggle
   - Full ES / EN i18n Switcher
   - Filterable Verified Projects Catalog
   - Interactive ROC Curve (Binormal exact-AUC calibration) + SHAP Intuition
   - Interactive 8x8 Spatial LISA Simulator (Row-standardized Queen Contiguity)
     with exact Global Moran's I, Normal z-score, Conditional Anselin LISA,
     and live Moran Scatterplot
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_THEME = "fj_portfolio_theme";
  const STORAGE_LANG = "fj_portfolio_lang";

  let currentLang = localStorage.getItem(STORAGE_LANG) === "en" ? "en" : "es";
  let activeModel = "rf";
  let activeFilter = "all";
  let highlightedCellIdx = -1;

  // --------------------------------------------------------------------------
  // Translations (ES default, EN toggle)
  // --------------------------------------------------------------------------
  const I18N = {
    es: {
      skip_link: "Saltar al contenido principal",
      brand_sub: "Estadística · ML · Espacial",
      nav_lab: "Laboratorio",
      nav_projects: "Proyectos",
      nav_research: "Investigación",
      nav_experience: "Experiencia",
      nav_stack: "Stack",
      nav_contact: "Contacto",

      hero_badge: "Ingeniería Estadística · UNT · Tercio Superior (2021–2026)",
      hero_subtitle: "Ciencia de Datos & Machine Learning · Estadística Espacial & Automatización Pública",
      hero_summary:
        "Diseño modelos predictivos, sistemas geoespaciales y pipelines ETL auditables para la toma de decisiones basadas en evidencia en gestión pública, econometría aplicada y finanzas cuantitativas.",
      hero_location: "Trujillo, Perú",
      hero_org: "OPMI / SGPMI — GORE La Libertad",
      cta_lab: "Explorar Laboratorio Interactivo",
      cta_projects: "Ver Proyectos",

      profile_card_title: "PERFIL_CUANTITATIVO.MD",
      profile_card_badge: "Verificado",
      hl_rf: "Alerta temprana de paralización (Random Forest vs XGBoost 0.9322 vs Logit 0.8449)",
      hl_clatse: "Ponente internacional en Medellín (Nov. 2023) · Estadística Espacial sísmica",
      hl_sigi: "Flask 14 Blueprints, SQLite WAL, API REST GZIP y Leaflet.js (+3,800 pts WGS84)",
      hl_etl: "Fuentes oficiales MEF/SIAF/SEACE 3.0, Formato 12-B (+800 CUIs) y CEJ (625 exp.)",
      btn_copy: "Copiar",
      btn_copy_email: "Copiar correo",
      copied_toast: "Correo copiado al portapapeles",
      view_repo: "Ver código en GitHub ↗",

      kpi_1: "Inversiones públicas modeladas",
      kpi_2: "Puntos geoespaciales WGS84",
      kpi_3: "Hogares ENAHO (LPA / AIDS)",
      kpi_4: "Procedimientos SEACE (SHA-256)",
      kpi_5: "Expedientes CEJ automatizados",

      lab_kicker: "Laboratorio Interactivo",
      lab_title: "Exploradores Cuantitativos en Vivo",
      lab_desc:
        "Visualizaciones interactivas sin dependencias externas ejecutadas en tu navegador: curvas ROC calibradas a los AUC reportados del proyecto de paralización y un simulador LISA 8×8 con contigüidad Queen e Índice de Moran exacto.",
      tab_roc: "Curva ROC & Umbral (SHAP)",
      tab_lisa: "Simulador Espacial LISA (8×8)",

      roc_chart_title: "Comparativa ROC — Alerta Temprana de Paralización",
      roc_chart_note: "Curvas binormales ilustrativas parametrizadas a los AUC verificados (n = 7,967 inversiones).",
      lbl_logit: "Regresión Logística",
      lbl_random: "Azar",
      lbl_threshold: "Umbral de decisión (τ)",
      hint_recall: "↑ Sensibilidad (más alertas)",
      hint_precision: "↑ Especificidad (menos falsas alarmas)",
      lbl_prevalence: "Tasa base simulada (π)",
      m_tpr: "Sensibilidad (TPR)",
      m_tnr: "Especificidad (TNR)",
      m_prec: "Precisión (PPV)*",
      m_f1: "F1 Score*",
      shap_title: "Dimensiones de Interpretabilidad (SHAP / OR)",
      shap_badge: "Ilustrativo",
      shap_note:
        "El pipeline real combina Odds Ratios (Logit) con valores SHAP sobre Random Forest y XGBoost. Barras conceptuales de peso relativo por bloque de variables:",
      roc_disclaimer:
        "*Métricas de umbral derivadas analíticamente de la aproximación binormal con AUC exacto; la prevalencia π es ajustable para explorar el compromiso precisión–cobertura.",

      lisa_grid_title: "Grilla Espacial 8×8 — Contigüidad Queen (W estandarizada)",
      lisa_grid_note:
        "Haz clic en cualquier celda para alternar su intensidad (0 → 1 → 2 → 3) y recalcular I de Moran y clusters de Anselin al instante.",
      preset_hotspot: "Hotspot / Coldspot",
      preset_checker: "Disperso (I < 0)",
      preset_gradient: "Gradiente",
      preset_random: "Aleatorio",
      leg_hh: "Alto-Alto (Hotspot)",
      leg_ll: "Bajo-Bajo (Coldspot)",
      leg_hl: "Outlier Alto-Bajo",
      leg_lh: "Outlier Bajo-Alto",
      leg_ns: "No significativo",
      m_moran_i: "I de Moran Global",
      m_moran_z: "z-score (Normal)",
      m_moran_e: "Valor Esperado E[I]",
      m_moran_regime: "Régimen espacial",
      regime_cluster: "Agrupamiento positivo",
      regime_disperse: "Dispersión negativa",
      regime_random: "Cercano a aleatorio",
      scatter_title: "Diagrama de Dispersión de Moran (z vs Wz)",
      slope_prefix: "pendiente =",
      lisa_hint:
        "Pasa el cursor o haz clic sobre una celda para inspeccionar su valor zᵢ, rezago Wzᵢ e Iᵢ local (z-score condicional de Anselin, |zᵢ| ≥ 1.65 ≈ α = 0.10 bilateral).",

      proj_kicker: "Portafolio Aplicado",
      proj_title: "Proyectos Destacados",
      proj_desc:
        "Selección de sistemas en producción, modelos estadísticos y paquetes reproducibles organizados por dominio.",
      f_all: "Todos (13)",
      f_public: "Gestión Pública & OPMI",
      f_spatial: "Estadística Espacial & Econometría",
      f_ml: "Machine Learning & Quant",
      f_software: "Ingeniería de Software & IA",

      res_kicker: "Producción Académica",
      res_title: "Investigación Científica y Congresos",
      res_desc:
        "Publicaciones arbitradas y ponencias internacionales centradas en autocorrelación espacial, geoestadística y modelamiento estadístico aplicado.",
      res1_loc: "Medellín, Colombia",
      res1_title: "Distribución Espacio-Temporal de Movimientos Sísmicos en Perú (2018–2023)",
      res1_desc:
        "Coautor y ponente. Evaluación de patrones de agrupamiento sísmico mediante Índice de Moran Global y Local (LISA), integrando flujos geoespaciales reproducibles.",
      res2_venue: "Revista de Investigación Estadística UNT · 2024–2025",
      res3_venue: "Revista de Investigación Estadística UNT · 2024–2025",
      res_coauthor: "Coautor",
      res2_title: "Modelos de Interpolación Sísmica mediante Geoestadística",
      res2_desc:
        "Comparación de variografía teórica (modelos Matérn, Exponencial y Gaussiano) y predicción espacial con Kriging Ordinario para superficies sísmicas continuas.",
      res3_title: "Indicadores de Desempeño en el Fútbol Peruano (Liga 1)",
      res3_desc:
        "Análisis cuantitativo de métricas de rendimiento colectivo e individual en la Liga 1 peruana, identificando asociaciones lineales fuertes (<code>r = 0.78</code>) con el desempeño en tabla.",

      exp_kicker: "Trayectoria",
      exp_title: "Experiencia, Formación y Certificaciones",
      exp1_date: "Sep. 2026 – Actualidad",
      exp1_role: "Practicante de Estadística y Ciencia de Datos",
      exp1_b1:
        "Modelamiento de alerta temprana de paralización sobre 7,967 inversiones públicas (Random Forest AUC = 0.9352, XGBoost AUC = 0.9322, Logit AUC = 0.8449, Odds Ratios y SHAP).",
      exp1_b2:
        "Desarrollo y despliegue del Visor Territorial SIGI Web (+3,800 puntos WGS84, Flask 14 Blueprints, SQLite WAL, PythonAnywhere, API REST GZIP y Leaflet.js).",
      exp1_b3:
        "Ingeniería de pipelines ETL híbridos (>10 fuentes MEF/SIAF/SEACE 3.0 y Formato 12-B, +800 CUIs), bot judicial CEJ (625 expedientes) y 3 tableros ejecutivos Power BI (Brechas, 12 provincias, Ranking 24 GOREs).",
      edu_school: "Universidad Nacional de Trujillo (UNT)",
      edu_role: "Ingeniería Estadística · Tercio Superior",
      edu_b1:
        "Ponente en XV CLATSE (Medellín, 2023) y coautor en la Revista de Investigación Estadística UNT (2024–2025).",
      edu_b2:
        "Especialización práctica en estadística espacial, econometría de hogares (ENAHO), aprendizaje automático supervisado y automatización reproducible en R y Python.",
      certs_title: "Certificaciones",
      cert_ibm_date: "Dic. 2025",
      cert_uni_py: "Python Básico",
      cert_uni_xl: "Excel Avanzado",

      stack_kicker: "Capacidades Técnicas",
      stack_title: "Stack Técnico",
      st_1_title: "Estadística & Econometría",
      st_2_title: "Machine Learning & Datos",
      st_3_title: "BI & Automatización Pública",
      st_4_title: "Ingeniería de Software & IA",

      contact_kicker: "Contacto Profesional",
      contact_title: "¿Conversemos sobre datos, modelos o automatización pública?",
      contact_desc:
        "Disponible para colaboraciones en ciencia de datos, estadística espacial, analítica gubernamental e investigación aplicada.",
      footer_loc: "Trujillo, Perú",
      back_to_top: "Volver arriba ↑"
    },
    en: {
      skip_link: "Skip to main content",
      brand_sub: "Statistics · ML · Spatial",
      nav_lab: "Lab",
      nav_projects: "Projects",
      nav_research: "Research",
      nav_experience: "Experience",
      nav_stack: "Stack",
      nav_contact: "Contact",

      hero_badge: "Statistical Engineering · UNT · Top Third (2021–2026)",
      hero_subtitle: "Data Science & Machine Learning · Spatial Statistics & Public Automation",
      hero_summary:
        "I build predictive models, geospatial systems, and auditable ETL pipelines for evidence-based decision-making in public investment management, applied econometrics, and quantitative finance.",
      hero_location: "Trujillo, Peru",
      hero_org: "OPMI / SGPMI — La Libertad Regional Gov.",
      cta_lab: "Explore Interactive Lab",
      cta_projects: "View Projects",

      profile_card_title: "QUANT_PROFILE.MD",
      profile_card_badge: "Verified",
      hl_rf: "Early-warning paralysis model (Random Forest vs XGBoost 0.9322 vs Logit 0.8449)",
      hl_clatse: "International speaker in Medellín (Nov. 2023) · Seismic spatial statistics",
      hl_sigi: "Flask 14 Blueprints, SQLite WAL, GZIP REST API & Leaflet.js (+3,800 WGS84 pts)",
      hl_etl: "Official MEF/SIAF/SEACE 3.0 feeds, Form 12-B (+800 CUIs) & CEJ bot (625 cases)",
      btn_copy: "Copy",
      btn_copy_email: "Copy email",
      copied_toast: "Email copied to clipboard",
      view_repo: "View code on GitHub ↗",

      kpi_1: "Public investments modeled",
      kpi_2: "WGS84 geospatial points",
      kpi_3: "ENAHO households (LPA / AIDS)",
      kpi_4: "SEACE procedures (SHA-256)",
      kpi_5: "Automated CEJ court cases",

      lab_kicker: "Interactive Lab",
      lab_title: "Live Quantitative Explorers",
      lab_desc:
        "Zero-dependency interactive visualizations running directly in your browser: ROC curves calibrated to verified AUCs from the public investment model and an 8×8 Queen-contiguity LISA simulator with exact Moran's I.",
      tab_roc: "ROC Curve & Threshold (SHAP)",
      tab_lisa: "Spatial LISA Simulator (8×8)",

      roc_chart_title: "ROC Comparison — Early Paralysis Warning",
      roc_chart_note: "Illustrative binormal curves parameterized to verified AUCs (n = 7,967 investments).",
      lbl_logit: "Logistic Regression",
      lbl_random: "Random",
      lbl_threshold: "Decision threshold (τ)",
      hint_recall: "↑ Sensitivity (more alerts)",
      hint_precision: "↑ Specificity (fewer false alarms)",
      lbl_prevalence: "Simulated base rate (π)",
      m_tpr: "Sensitivity (TPR)",
      m_tnr: "Specificity (TNR)",
      m_prec: "Precision (PPV)*",
      m_f1: "F1 Score*",
      shap_title: "Interpretability Dimensions (SHAP / OR)",
      shap_badge: "Illustrative",
      shap_note:
        "The production pipeline pairs Odds Ratios (Logit) with SHAP values on Random Forest and XGBoost. Conceptual relative-weight bars by feature block:",
      roc_disclaimer:
        "*Threshold metrics are derived analytically from the exact-AUC binormal approximation; prevalence π is adjustable to explore the precision–recall trade-off.",

      lisa_grid_title: "8×8 Spatial Grid — Queen Contiguity (Row-Standardized W)",
      lisa_grid_note:
        "Click any cell to cycle its intensity (0 → 1 → 2 → 3) and recompute global Moran's I and Anselin clusters live.",
      preset_hotspot: "Hotspot / Coldspot",
      preset_checker: "Dispersed (I < 0)",
      preset_gradient: "Gradient",
      preset_random: "Random",
      leg_hh: "High-High (Hotspot)",
      leg_ll: "Low-Low (Coldspot)",
      leg_hl: "High-Low Outlier",
      leg_lh: "Low-High Outlier",
      leg_ns: "Not significant",
      m_moran_i: "Global Moran's I",
      m_moran_z: "z-score (Normal)",
      m_moran_e: "Expected E[I]",
      m_moran_regime: "Spatial regime",
      regime_cluster: "Positive clustering",
      regime_disperse: "Negative dispersion",
      regime_random: "Near random",
      scatter_title: "Moran Scatterplot (z vs Wz)",
      slope_prefix: "slope =",
      lisa_hint:
        "Hover or click any cell to inspect its standardized value zᵢ, spatial lag Wzᵢ, and local Iᵢ (Anselin conditional z-score, |zᵢ| ≥ 1.65 ≈ two-sided α = 0.10).",

      proj_kicker: "Applied Portfolio",
      proj_title: "Featured Projects",
      proj_desc:
        "Production systems, statistical models, and reproducible packages grouped by domain.",
      f_all: "All (13)",
      f_public: "Public Sector & OPMI",
      f_spatial: "Spatial Stats & Econometrics",
      f_ml: "Machine Learning & Quant",
      f_software: "Software Eng. & AI",

      res_kicker: "Academic Output",
      res_title: "Scientific Research & Conferences",
      res_desc:
        "Peer-reviewed publications and international conference talks focused on spatial autocorrelation, geostatistics, and applied statistical modeling.",
      res1_loc: "Medellín, Colombia",
      res1_title: "Spatio-Temporal Distribution of Seismic Events in Peru (2018–2023)",
      res1_desc:
        "Co-author and speaker. Evaluation of seismic clustering patterns via Global and Local Moran's I (LISA) using reproducible geospatial workflows.",
      res2_venue: "UNT Statistical Research Journal · 2024–2025",
      res3_venue: "UNT Statistical Research Journal · 2024–2025",
      res_coauthor: "Co-author",
      res2_title: "Seismic Interpolation Models via Geostatistics",
      res2_desc:
        "Comparison of theoretical variography (Matérn, Exponential, and Gaussian models) and Ordinary Kriging spatial prediction for continuous seismic surfaces.",
      res3_title: "Performance Indicators in Peruvian Football (Liga 1)",
      res3_desc:
        "Quantitative analysis of collective and individual performance metrics in Peru's Liga 1, identifying strong linear associations (<code>r = 0.78</code>) with standings.",

      exp_kicker: "Background",
      exp_title: "Experience, Education & Certifications",
      exp1_date: "Sep. 2026 – Present",
      exp1_role: "Statistics & Data Science Intern",
      exp1_b1:
        "Early-warning paralysis modeling across 7,967 public investments (Random Forest AUC = 0.9352, XGBoost AUC = 0.9322, Logit AUC = 0.8449, Odds Ratios & SHAP).",
      exp1_b2:
        "Development and deployment of SIGI Web Territorial Viewer (+3,800 WGS84 points, Flask 14 Blueprints, SQLite WAL, PythonAnywhere, GZIP REST API & Leaflet.js).",
      exp1_b3:
        "Hybrid ETL pipelines (>10 official MEF/SIAF/SEACE 3.0 feeds & Form 12-B, +800 CUIs), CEJ court bot (625 cases), and 3 Power BI executive dashboards (Gaps, 12 provinces, 24 GORE ranking).",
      edu_school: "National University of Trujillo (UNT)",
      edu_role: "Statistical Engineering · Top Third",
      edu_b1:
        "Speaker at XV CLATSE (Medellín, 2023) and co-author in the UNT Statistical Research Journal (2024–2025).",
      edu_b2:
        "Hands-on focus in spatial statistics, household econometrics (ENAHO), supervised machine learning, and reproducible automation in R and Python.",
      certs_title: "Certifications",
      cert_ibm_date: "Dec. 2025",
      cert_uni_py: "Basic Python",
      cert_uni_xl: "Advanced Excel",

      stack_kicker: "Technical Capabilities",
      stack_title: "Tech Stack",
      st_1_title: "Statistics & Econometrics",
      st_2_title: "Machine Learning & Data",
      st_3_title: "BI & Public Automation",
      st_4_title: "Software Eng. & AI",

      contact_kicker: "Professional Contact",
      contact_title: "Let's discuss data, models, or public-sector automation",
      contact_desc:
        "Open to collaborations in data science, spatial statistics, government analytics, and applied research.",
      footer_loc: "Trujillo, Peru",
      back_to_top: "Back to top ↑"
    }
  };

  // --------------------------------------------------------------------------
  // Verified Projects Data (13 items)
  // --------------------------------------------------------------------------
  const CATEGORY_LABELS = {
    es: {
      public: "OPMI / Público",
      spatial: "Espacial / Econometría",
      ml: "ML / Quant",
      software: "Software / IA"
    },
    en: {
      public: "OPMI / Public",
      spatial: "Spatial / Econometrics",
      ml: "ML / Quant",
      software: "Software / AI"
    }
  };

  const PROJECTS = [
    {
      cats: ["public", "ml"],
      metric: "AUC 0.9352",
      title: {
        es: "Alerta Temprana de Paralización de Inversiones",
        en: "Early-Warning Public Investment Paralysis Model"
      },
      desc: {
        es: "Modelamiento predictivo sobre 7,967 inversiones públicas comparando Random Forest (AUC = 0.9352), XGBoost (0.9322) y Regresión Logística (0.8449) con interpretabilidad vía Odds Ratios y SHAP.",
        en: "Predictive modeling on 7,967 public investments comparing Random Forest (AUC = 0.9352), XGBoost (0.9322), and Logistic Regression (0.8449) with Odds Ratios and SHAP interpretability."
      },
      tags: ["Random Forest", "XGBoost", "Logit", "SHAP", "7,967 inv."]
    },
    {
      cats: ["public", "spatial", "software"],
      metric: "+3,800 pts",
      title: {
        es: "Visor Territorial SIGI Web",
        en: "SIGI Web Territorial Viewer"
      },
      desc: {
        es: "Plataforma geoespacial interactiva con más de 3,800 puntos WGS84 desplegada en PythonAnywhere. Arquitectura modular con Flask (14 Blueprints), SQLite WAL, API REST GZIP y Leaflet.js.",
        en: "Interactive geospatial platform hosting +3,800 WGS84 points deployed on PythonAnywhere. Modular architecture with Flask (14 Blueprints), SQLite WAL, GZIP REST API, and Leaflet.js."
      },
      tags: ["Flask 14 BP", "SQLite WAL", "API REST GZIP", "Leaflet.js", "WGS84"]
    },
    {
      cats: ["public", "software"],
      metric: ">10 fuentes",
      title: {
        es: "Pipelines ETL Híbridos MEF / SIAF / SEACE 3.0",
        en: "Hybrid MEF / SIAF / SEACE 3.0 ETL Pipelines"
      },
      desc: {
        es: "Consolidación automatizada de más de 10 fuentes oficiales incluyendo Formato 12-B (+800 CUIs) mediante Playwright, Selenium, Requests, GitHub Actions y Task Scheduler.",
        en: "Automated ingestion of 10+ official government feeds including Form 12-B (+800 CUIs) orchestrated with Playwright, Selenium, Requests, GitHub Actions, and Task Scheduler."
      },
      tags: ["Playwright", "Selenium", "Requests", "GitHub Actions", "+800 CUIs"]
    },
    {
      cats: ["public", "software"],
      metric: "625 exp.",
      title: {
        es: "Bot Judicial CEJ Automatizado",
        en: "Automated CEJ Court-Case Bot"
      },
      desc: {
        es: "Seguimiento masivo y trazable de 625 expedientes judiciales en el portal CEJ usando automatización con Playwright, preprocesamiento de imagen con OpenCV y OCR vía ddddocr.",
        en: "Traceable batch monitoring of 625 court cases from Peru's CEJ portal using Playwright automation, OpenCV image preprocessing, and ddddocr OCR."
      },
      tags: ["Playwright", "OpenCV", "ddddocr", "Python"]
    },
    {
      cats: ["public"],
      metric: "3 tableros",
      title: {
        es: "Tableros Ejecutivos Power BI (OPMI)",
        en: "Power BI Executive Dashboards (OPMI)"
      },
      desc: {
        es: "Suite de 3 tableros estratégicos para dirección regional: cierre de Brechas, seguimiento territorial en las 12 provincias de La Libertad y Ranking comparativo de los 24 GOREs.",
        en: "Suite of 3 strategic dashboards for regional leadership: Service Gaps, 12-province territorial tracking in La Libertad, and comparative ranking of all 24 regional governments (GOREs)."
      },
      tags: ["Power BI", "DAX", "12 provincias", "24 GOREs"]
    },
    {
      cats: ["public", "software"],
      metric: "Suite",
      title: {
        es: "OPMI Cartera Suite (opmi-cartera-suite)",
        en: "OPMI Portfolio Suite (opmi-cartera-suite)"
      },
      desc: {
        es: "Herramienta modular para consistencia y seguimiento de cartera de inversiones públicas alineada a Formatos Invierte.pe, SIAF y reportes ejecutivos.",
        en: "Modular toolkit for public investment portfolio consistency checks and tracking aligned with Invierte.pe formats, SIAF, and executive reporting."
      },
      tags: ["Invierte.pe", "SIAF/MEF", "Python", "Excel"],
      repoUrl: "https://github.com/F3rnandoJulian/opmi-cartera-suite"
    },
    {
      cats: ["spatial", "ml"],
      metric: "33,702 hog.",
      title: {
        es: "ENAHO: Perfiles Latentes & Demanda Engel/AIDS",
        en: "ENAHO: Latent Profiles & Engel/AIDS Demand"
      },
      desc: {
        es: "Modelamiento microeconométrico de 33,702 hogares INEI con Análisis de Perfiles Latentes (LPA) y elasticidades de Engel/AIDS, complementado con segmentación RFM sobre 4,372 clientes.",
        en: "Microeconometric modeling of 33,702 INEI households using Latent Profile Analysis (LPA) and Engel/AIDS elasticities, paired with RFM segmentation on 4,372 customers."
      },
      tags: ["ENAHO / INEI", "LPA", "Engel / AIDS", "RFM (4,372)"]
    },
    {
      cats: ["public", "ml"],
      metric: "888 proc.",
      title: {
        es: "Auditoría SEACE & Licitaciones Desiertas",
        en: "SEACE Audit & Failed-Tender Discriminant Model"
      },
      desc: {
        es: "Dataset auditado con huella SHA-256 sobre 888 procedimientos SEACE (419 CUIs, 51 variables) para Análisis Discriminante de factores asociados a procesos desiertos.",
        en: "SHA-256 audited dataset of 888 SEACE procurement procedures (419 CUIs, 51 variables) for Discriminant Analysis of failed tender drivers."
      },
      tags: ["SHA-256", "419 CUIs", "51 vars", "Discriminante"]
    },
    {
      cats: ["spatial", "ml"],
      metric: "R + Python",
      title: {
        es: "Kit Maestro de Econometría, Espacial y ML",
        en: "Master Kit: Econometrics, Spatial Stats & ML"
      },
      desc: {
        es: "Repositorio estandarizado (kit-econometria-espacial-ml) con flujos reproducibles en R y Python para econometría clásica, estadística espacial, DOE, multivariado y ML.",
        en: "Standardized toolkit (kit-econometria-espacial-ml) with reproducible R and Python workflows for econometrics, spatial statistics, DOE, multivariate analysis, and ML."
      },
      tags: ["Rscript", "Python", "sf / spdep", "Econometría", "ML"],
      repoUrl: "https://github.com/F3rnandoJulian/kit-econometria-espacial-ml"
    },
    {
      cats: ["ml", "software"],
      metric: "50 tests",
      title: {
        es: "trading_bot_lab v1–v3.2",
        en: "trading_bot_lab v1–v3.2"
      },
      desc: {
        es: "Motor de backtesting causal OHLCV spot (BTC, ETH, PAXG) con simulación Monte Carlo, persistencia SQLite y suite de 50 pruebas unitarias automatizadas.",
        en: "Causal spot OHLCV backtesting engine (BTC, ETH, PAXG) featuring Monte Carlo simulation, SQLite persistence, and 50 automated unit tests."
      },
      tags: ["OHLCV", "Monte Carlo", "SQLite", "50 unit tests"]
    },
    {
      cats: ["ml"],
      metric: "Ensemble",
      title: {
        es: "modelos_ml_hackathon — Riesgo Crediticio",
        en: "modelos_ml_hackathon — Credit Risk Ensemble"
      },
      desc: {
        es: "Ensamble tabular heterogéneo combinando LightGBM, XGBoost, CatBoost y Regresión Logística transformada con cuantiles y splines para evaluación de riesgo crediticio.",
        en: "Heterogeneous tabular ensemble combining LightGBM, XGBoost, CatBoost, and Quantile/Spline Logistic Regression for credit risk scoring."
      },
      tags: ["LightGBM", "XGBoost", "CatBoost", "Splines"]
    },
    {
      cats: ["public", "software"],
      metric: "Normativo",
      title: {
        es: "Pronunciamientos_OECE",
        en: "Pronunciamientos_OECE"
      },
      desc: {
        es: "Scraping estructurado y catálogo normativo de pronunciamientos OECE/OSCE/TCP con exportación reproducible en JSON, Excel y PDF.",
        en: "Structured scraping and regulatory catalog of OECE/OSCE/TCP rulings exported reproducibly to JSON, Excel, and PDF."
      },
      tags: ["Scraping", "OECE / OSCE", "JSON", "Excel / PDF"]
    },
    {
      cats: ["software"],
      metric: "MCP / IA",
      title: {
        es: "cadcraft-chatgpt / Mi Cine / Auto-Shorts Studio",
        en: "cadcraft-chatgpt / Mi Cine / Auto-Shorts Studio"
      },
      desc: {
        es: "Servidor MCP y especificación OpenAPI 3.0.3 para CADCraft (Rust), gestor multimedia local Flask/mpv/Real-Debrid y automatización de video con Gemini API.",
        en: "MCP server & OpenAPI 3.0.3 spec for CADCraft (Rust), local Flask/mpv/Real-Debrid media manager, and automated video workflow powered by Gemini API."
      },
      tags: ["MCP", "OpenAPI 3.0.3", "Rust", "Flask / mpv", "Gemini API"]
    }
  ];

  // Conceptual block weights for SHAP/OR illustration (explicitly labeled illustrative)
  const SHAP_BLOCKS = {
    rf: [
      { es: "Ejecución financiera y devengado", en: "Financial execution & accrual", pct: 92 },
      { es: "Antigüedad y plazo de obra", en: "Project age & timeline", pct: 78 },
      { es: "Contratación y alertas SEACE", en: "Procurement & SEACE flags", pct: 64 },
      { es: "Unidad ejecutora y sector", en: "Executing unit & sector", pct: 52 },
      { es: "Contexto territorial / geográfico", en: "Territorial / geographic context", pct: 39 }
    ],
    xgb: [
      { es: "Ejecución financiera y devengado", en: "Financial execution & accrual", pct: 95 },
      { es: "Contratación y alertas SEACE", en: "Procurement & SEACE flags", pct: 74 },
      { es: "Antigüedad y plazo de obra", en: "Project age & timeline", pct: 69 },
      { es: "Unidad ejecutora y sector", en: "Executing unit & sector", pct: 48 },
      { es: "Contexto territorial / geográfico", en: "Territorial / geographic context", pct: 36 }
    ],
    logit: [
      { es: "Ejecución financiera y devengado", en: "Financial execution & accrual", pct: 86 },
      { es: "Antigüedad y plazo de obra", en: "Project age & timeline", pct: 71 },
      { es: "Unidad ejecutora y sector", en: "Executing unit & sector", pct: 58 },
      { es: "Contratación y alertas SEACE", en: "Procurement & SEACE flags", pct: 49 },
      { es: "Contexto territorial / geográfico", en: "Territorial / geographic context", pct: 28 }
    ]
  };

  // --------------------------------------------------------------------------
  // Math helpers: Normal PDF, CDF, Inverse CDF (Acklam approximation)
  // --------------------------------------------------------------------------
  function normCdf(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989422804014327 * Math.exp(-0.5 * x * x);
    const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x >= 0 ? 1 - p : p;
  }

  function normInv(p) {
    const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
    const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
    const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
    const plow = 0.02425;
    const phigh = 1 - plow;
    let q, r;
    if (p < plow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p <= phigh) {
      q = p - 0.5;
      r = q * q;
      return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  // --------------------------------------------------------------------------
  // ROC Curve Lab (exact binormal AUC = Phi(d / sqrt(2)))
  // --------------------------------------------------------------------------
  const ROC_MODELS = {
    rf: { name: "Random Forest", auc: 0.9352, color: "#38bdf8" },
    xgb: { name: "XGBoost", auc: 0.9322, color: "#34d399" },
    logit: { name: "Logit", auc: 0.8449, color: "#fbbf24" }
  };

  Object.values(ROC_MODELS).forEach((m) => {
    m.d = Math.SQRT2 * normInv(m.auc);
  });

  function rocPointAtThreshold(model, tau) {
    // Symmetric binormal score distributions: N(-d/2, 1) for negative, N(+d/2, 1) for positive
    // Cutoff c mapped cleanly from probability threshold tau in (0.05, 0.95)
    const c = normInv(Math.min(0.995, Math.max(0.005, tau))) * 0.95;
    const fpr = 1 - normCdf(c + model.d / 2);
    const tpr = 1 - normCdf(c - model.d / 2);
    return { fpr, tpr };
  }

  function drawRocCanvas() {
    const canvas = document.getElementById("roc-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(300, Math.round(rect.width || 620));
    const cssH = Math.round(cssW * 0.63);
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = { top: 24, right: 24, bottom: 46, left: 54 };
    const pw = cssW - pad.left - pad.right;
    const ph = cssH - pad.top - pad.bottom;

    const bg = cssVar("--canvas-bg");
    const grid = cssVar("--canvas-grid");
    const axis = cssVar("--canvas-axis");
    const text = cssVar("--canvas-text");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const toX = (v) => pad.left + v * pw;
    const toY = (v) => pad.top + (1 - v) * ph;

    // Gridlines
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.fillStyle = text;

    for (let i = 0; i <= 5; i++) {
      const val = i * 0.2;
      const x = toX(val);
      const y = toY(val);
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + ph);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + pw, y);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillText(val.toFixed(1), x, pad.top + ph + 16);
      ctx.textAlign = "right";
      ctx.fillText(val.toFixed(1), pad.left - 8, y + 4);
    }

    // Axes frame
    ctx.strokeStyle = axis;
    ctx.lineWidth = 1.25;
    ctx.strokeRect(pad.left, pad.top, pw, ph);

    // Axis titles
    ctx.fillStyle = text;
    ctx.font = "600 12px Inter, Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(currentLang === "es" ? "Tasa de Falsos Positivos (FPR = 1 − Especificidad)" : "False Positive Rate (FPR = 1 − Specificity)", pad.left + pw / 2, cssH - 10);

    ctx.save();
    ctx.translate(16, pad.top + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(currentLang === "es" ? "Tasa de Verdaderos Positivos (TPR)" : "True Positive Rate (TPR)", 0, 0);
    ctx.restore();

    // Diagonal random classifier
    ctx.save();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    ctx.lineTo(toX(1), toY(1));
    ctx.stroke();
    ctx.restore();

    // Shaded area under active model
    const active = ROC_MODELS[activeModel];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    for (let i = 0; i <= 160; i++) {
      const fpr = i / 160;
      const tpr = fpr === 0 ? 0 : fpr === 1 ? 1 : normCdf(normInv(fpr) + active.d);
      ctx.lineTo(toX(fpr), toY(tpr));
    }
    ctx.lineTo(toX(1), toY(0));
    ctx.closePath();
    ctx.fillStyle = active.color + "1c";
    ctx.fill();
    ctx.restore();

    // Draw all 3 curves (active highlighted)
    ["logit", "xgb", "rf"].forEach((key) => {
      const m = ROC_MODELS[key];
      const isAct = key === activeModel;
      ctx.save();
      ctx.strokeStyle = m.color;
      ctx.globalAlpha = isAct ? 1 : 0.42;
      ctx.lineWidth = isAct ? 3.1 : 1.75;
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const fpr = i / 160;
        const tpr = fpr === 0 ? 0 : fpr === 1 ? 1 : normCdf(normInv(fpr) + m.d);
        if (i === 0) ctx.moveTo(toX(fpr), toY(tpr));
        else ctx.lineTo(toX(fpr), toY(tpr));
      }
      ctx.stroke();
      ctx.restore();
    });

    // Operating point at threshold tau
    const tau = parseFloat(document.getElementById("threshold-slider").value);
    const prev = parseFloat(document.getElementById("prevalence-slider").value) / 100;
    const pt = rocPointAtThreshold(active, tau);
    const px = toX(pt.fpr);
    const py = toY(pt.tpr);

    // Crosshairs
    ctx.save();
    ctx.strokeStyle = active.color;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(px, pad.top + ph);
    ctx.lineTo(px, py);
    ctx.lineTo(pad.left, py);
    ctx.stroke();
    ctx.restore();

    // Dot
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = active.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = bg;
    ctx.stroke();

    // Floating callout
    const label = `τ=${tau.toFixed(2)} (${(pt.fpr * 100).toFixed(0)}%, ${(pt.tpr * 100).toFixed(0)}%)`;
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    const tw = ctx.measureText(label).width + 12;
    const bx = Math.min(pad.left + pw - tw - 4, Math.max(pad.left + 4, px + 10));
    const by = Math.max(pad.top + 6, py - 28);
    ctx.fillStyle = bg;
    ctx.strokeStyle = active.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active.color;
    ctx.textAlign = "left";
    ctx.fillText(label, bx + 6, by + 15);

    // Update numeric metrics panel
    const tpr = pt.tpr;
    const fpr = pt.fpr;
    const tnr = 1 - fpr;
    const ppv = (tpr * prev) / Math.max(1e-9, tpr * prev + fpr * (1 - prev));
    const f1 = (2 * ppv * tpr) / Math.max(1e-9, ppv + tpr);

    document.getElementById("threshold-value").textContent = tau.toFixed(2);
    document.getElementById("prevalence-value").textContent = `${Math.round(prev * 100)}%`;
    document.getElementById("metric-tpr").textContent = `${(tpr * 100).toFixed(1)}%`;
    document.getElementById("metric-tnr").textContent = `${(tnr * 100).toFixed(1)}%`;
    document.getElementById("metric-prec").textContent = `${(ppv * 100).toFixed(1)}%`;
    document.getElementById("metric-f1").textContent = f1.toFixed(3);
  }

  function renderShapBars() {
    const host = document.getElementById("shap-bars");
    if (!host) return;
    const items = SHAP_BLOCKS[activeModel];
    host.innerHTML = items
      .map(
        (it) => `
        <div class="shap-row">
          <div class="shap-row-label">
            <span>${it[currentLang]}</span>
            <strong>${it.pct}%</strong>
          </div>
          <div class="shap-track"><div class="shap-fill" style="width:${it.pct}%"></div></div>
        </div>`
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // Spatial LISA 8x8 Simulator (Exact Queen Contiguity + Anselin 1995)
  // --------------------------------------------------------------------------
  const N_SIDE = 8;
  const N_CELLS = N_SIDE * N_SIDE;
  let gridValues = new Array(N_CELLS).fill(0);

  // Precompute Queen neighbors and row-standardized weights
  const queenNeighbors = [];
  for (let r = 0; r < N_SIDE; r++) {
    for (let c = 0; c < N_SIDE; c++) {
      const nb = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < N_SIDE && nc >= 0 && nc < N_SIDE) {
            nb.push(nr * N_SIDE + nc);
          }
        }
      }
      queenNeighbors.push(nb);
    }
  }

  function loadPreset(name) {
    for (let r = 0; r < N_SIDE; r++) {
      for (let c = 0; c < N_SIDE; c++) {
        const i = r * N_SIDE + c;
        if (name === "hotspot") {
          if (r <= 2 && c <= 2) gridValues[i] = 3;
          else if (r <= 3 && c <= 3) gridValues[i] = 2;
          else if (r >= 5 && c >= 5) gridValues[i] = 0;
          else if (r >= 4 && c >= 4) gridValues[i] = 1;
          else if (r === 6 && c === 1) gridValues[i] = 3; // isolated HL outlier
          else gridValues[i] = (r + c) % 2 === 0 ? 1 : 2;
        } else if (name === "checker") {
          // Alternating columns yield strongly negative Moran's I under Queen contiguity
          gridValues[i] = c % 2 === 0 ? 3 : 0;
        } else if (name === "gradient") {
          gridValues[i] = Math.min(3, Math.floor(((7 - r) + (7 - c)) / 3.8));
        } else {
          gridValues[i] = Math.floor(Math.random() * 4);
        }
      }
    }
    highlightedCellIdx = -1;
    computeAndRenderLisa();
  }

  function computeMoranAndLisa(vals) {
    const n = vals.length;
    const mean = vals.reduce((a, b) => a + b, 0) / n;
    const devs = vals.map((v) => v - mean);
    const m2 = devs.reduce((a, d) => a + d * d, 0) / n;
    const sd = Math.sqrt(m2);

    if (sd < 1e-12) {
      return {
        I: 0,
        zScore: 0,
        EI: -1 / (n - 1),
        z: new Array(n).fill(0),
        wz: new Array(n).fill(0),
        Ii: new Array(n).fill(0),
        zi: new Array(n).fill(0),
        clusters: new Array(n).fill("NS")
      };
    }

    const z = devs.map((d) => d / sd);
    const wz = new Array(n).fill(0);
    const Ii = new Array(n).fill(0);
    const zi = new Array(n).fill(0);

    // Row-standardized W => S0 = n
    let S1 = 0;
    let S2 = 0;
    const colSums = new Array(n).fill(0);
    const rowSums = new Array(n).fill(1);

    for (let i = 0; i < n; i++) {
      const k = queenNeighbors[i].length;
      const w = 1 / k;
      let lag = 0;
      for (const j of queenNeighbors[i]) {
        lag += w * z[j];
        colSums[j] += w;
        const wk = 1 / queenNeighbors[j].length;
        S1 += (w + wk) * (w + wk);
      }
      wz[i] = lag;
      Ii[i] = z[i] * lag;
    }
    S1 *= 0.5;
    for (let i = 0; i < n; i++) {
      const t = rowSums[i] + colSums[i];
      S2 += t * t;
    }

    const I = Ii.reduce((a, b) => a + b, 0) / n;
    const EI = -1 / (n - 1);

    // Exact normality-assumption variance of Global Moran's I (with row-standardized S0 = n)
    const S0 = n;
    const varI = (n * n * S1 - n * S2 + 3 * S0 * S0) / (S0 * S0 * (n * n - 1)) - EI * EI;
    const zScore = varI > 0 ? (I - EI) / Math.sqrt(varI) : 0;

    // Local Moran's I conditional expectations & variance (Anselin 1995, standardized z)
    const b2 = devs.reduce((a, d) => a + Math.pow(d, 4), 0) / n / (m2 * m2);
    const clusters = new Array(n).fill("NS");

    for (let i = 0; i < n; i++) {
      const k = queenNeighbors[i].length;
      const wi2 = 1 / k; // sum_j w_ij^2 = k * (1/k)^2 = 1/k
      const wiSq = 1; // (sum_j w_ij)^2 = 1
      const EIi = -(1) / (n - 1);
      const A = (wi2 * (n - b2)) / (n - 1);
      const B = ((wiSq - wi2) * (2 * b2 - n)) / ((n - 1) * (n - 2));
      const varIi = Math.max(1e-9, A + B - EIi * EIi);
      zi[i] = (Ii[i] - EIi) / Math.sqrt(varIi);

      if (Math.abs(zi[i]) >= 1.65) {
        if (z[i] > 0 && wz[i] > 0) clusters[i] = "HH";
        else if (z[i] < 0 && wz[i] < 0) clusters[i] = "LL";
        else if (z[i] > 0 && wz[i] < 0) clusters[i] = "HL";
        else clusters[i] = "LH";
      } else {
        clusters[i] = "NS";
      }
    }

    return { I, zScore, EI, z, wz, Ii, zi, clusters };
  }

  let latestLisa = null;

  function computeAndRenderLisa() {
    latestLisa = computeMoranAndLisa(gridValues);
    const { I, zScore, EI, clusters } = latestLisa;

    document.getElementById("moran-i").textContent = I.toFixed(4);
    document.getElementById("moran-z").textContent = zScore.toFixed(2);
    document.getElementById("moran-e").textContent = EI.toFixed(4);
    document.getElementById("moran-slope").textContent = `${I18N[currentLang].slope_prefix} ${I.toFixed(3)}`;

    const regimeEl = document.getElementById("moran-regime");
    if (zScore >= 1.96) {
      regimeEl.textContent = I18N[currentLang].regime_cluster;
      regimeEl.style.color = "var(--accent-rose)";
    } else if (zScore <= -1.96) {
      regimeEl.textContent = I18N[currentLang].regime_disperse;
      regimeEl.style.color = "var(--accent-cyan)";
    } else {
      regimeEl.textContent = I18N[currentLang].regime_random;
      regimeEl.style.color = "var(--text-muted)";
    }

    // Build / update grid buttons
    const gridEl = document.getElementById("lisa-grid");
    if (gridEl.children.length !== N_CELLS) {
      gridEl.innerHTML = "";
      for (let i = 0; i < N_CELLS; i++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lisa-cell";
        btn.setAttribute("role", "gridcell");
        btn.dataset.idx = String(i);
        btn.addEventListener("click", () => {
          gridValues[i] = (gridValues[i] + 1) % 4;
          highlightedCellIdx = i;
          document.querySelectorAll(".preset-row .pill-btn").forEach((b) => b.classList.remove("is-active"));
          computeAndRenderLisa();
          updateCellInfo(i);
        });
        btn.addEventListener("mouseenter", () => {
          highlightedCellIdx = i;
          updateCellInfo(i);
          drawMoranScatter();
        });
        btn.addEventListener("focus", () => {
          highlightedCellIdx = i;
          updateCellInfo(i);
          drawMoranScatter();
        });
        gridEl.appendChild(btn);
      }
    }

    for (let i = 0; i < N_CELLS; i++) {
      const btn = gridEl.children[i];
      const cl = clusters[i];
      btn.dataset.cluster = cl;
      btn.classList.toggle("is-highlighted", i === highlightedCellIdx);
      btn.innerHTML = `<span>${gridValues[i]}</span><small>${cl}</small>`;
      const r = Math.floor(i / N_SIDE) + 1;
      const c = (i % N_SIDE) + 1;
      btn.setAttribute("aria-label", `R${r}C${c}: ${gridValues[i]} (${cl})`);
    }

    // Cluster counts
    const counts = { HH: 0, LL: 0, HL: 0, LH: 0, NS: 0 };
    clusters.forEach((c) => { counts[c] += 1; });
    document.getElementById("cluster-counts").innerHTML = Object.entries(counts)
      .map(([k, v]) => `<span class="cluster-pill">${k}: ${v}</span>`)
      .join("");

    drawMoranScatter();
  }

  function updateCellInfo(i) {
    if (!latestLisa || i < 0 || i >= N_CELLS) return;
    const r = Math.floor(i / N_SIDE) + 1;
    const c = (i % N_SIDE) + 1;
    const el = document.getElementById("lisa-cell-info");
    el.textContent =
      `(${r}, ${c}) · x=${gridValues[i]} · zᵢ=${latestLisa.z[i].toFixed(2)} · Wzᵢ=${latestLisa.wz[i].toFixed(2)} · Iᵢ=${latestLisa.Ii[i].toFixed(2)} · z(Iᵢ)=${latestLisa.zi[i].toFixed(2)} [${latestLisa.clusters[i]}]`;
  }

  function drawMoranScatter() {
    const canvas = document.getElementById("moran-canvas");
    if (!canvas || !latestLisa) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || 380));
    const cssH = Math.round(cssW * 0.68);
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = { top: 18, right: 18, bottom: 36, left: 42 };
    const pw = cssW - pad.left - pad.right;
    const ph = cssH - pad.top - pad.bottom;

    const bg = cssVar("--canvas-bg");
    const grid = cssVar("--canvas-grid");
    const axis = cssVar("--canvas-axis");
    const text = cssVar("--canvas-text");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const maxAbs = Math.max(
      2.2,
      ...latestLisa.z.map((v) => Math.abs(v)),
      ...latestLisa.wz.map((v) => Math.abs(v))
    );
    const lim = Math.min(3.5, Math.ceil(maxAbs * 1.1 * 2) / 2);

    const toX = (v) => pad.left + ((v + lim) / (2 * lim)) * pw;
    const toY = (v) => pad.top + ((lim - v) / (2 * lim)) * ph;

    // Quadrant crosshairs at 0
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(toX(0), pad.top);
    ctx.lineTo(toX(0), pad.top + ph);
    ctx.moveTo(pad.left, toY(0));
    ctx.lineTo(pad.left + pw, toY(0));
    ctx.stroke();

    // Frame
    ctx.strokeStyle = axis;
    ctx.strokeRect(pad.left, pad.top, pw, ph);

    // Quadrant labels
    ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.fillStyle = text;
    ctx.globalAlpha = 0.65;
    ctx.textAlign = "right";
    ctx.fillText("HH", pad.left + pw - 6, pad.top + 13);
    ctx.fillText("HL", pad.left + pw - 6, pad.top + ph - 6);
    ctx.textAlign = "left";
    ctx.fillText("LH", pad.left + 6, pad.top + 13);
    ctx.fillText("LL", pad.left + 6, pad.top + ph - 6);
    ctx.globalAlpha = 1;

    // Regression line: Wz = I * z
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toX(-lim), toY(latestLisa.I * -lim));
    ctx.lineTo(toX(lim), toY(latestLisa.I * lim));
    ctx.stroke();

    // Points
    const colorMap = {
      HH: "#ef4444",
      LL: "#38bdf8",
      HL: "#f59e0b",
      LH: "#8b5cf6",
      NS: "#94a3b8"
    };

    for (let i = 0; i < N_CELLS; i++) {
      const px = toX(latestLisa.z[i]);
      const py = toY(latestLisa.wz[i]);
      const isHi = i === highlightedCellIdx;
      ctx.beginPath();
      ctx.arc(px, py, isHi ? 6 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = colorMap[latestLisa.clusters[i]];
      ctx.globalAlpha = isHi ? 1 : 0.85;
      ctx.fill();
      if (isHi) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Axis titles
    ctx.fillStyle = text;
    ctx.font = "600 11px Inter, Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("zᵢ", pad.left + pw / 2, cssH - 10);
    ctx.save();
    ctx.translate(14, pad.top + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Wzᵢ", 0, 0);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Render Projects
  // --------------------------------------------------------------------------
  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;
    const filtered = activeFilter === "all"
      ? PROJECTS
      : PROJECTS.filter((p) => p.cats.includes(activeFilter));

    grid.innerHTML = filtered
      .map((p) => {
        const catTags = p.cats
          .map((c) => `<span class="cat-tag">${CATEGORY_LABELS[currentLang][c]}</span>`)
          .join("");
        const chips = p.tags.map((t) => `<span class="chip">${t}</span>`).join("");
        const repoLink = p.repoUrl
          ? `<a class="project-repo-link" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">${I18N[currentLang].view_repo}</a>`
          : "";
        return `
          <article class="project-card">
            <div class="project-card-head">
              <div class="project-cats">${catTags}</div>
              <span class="project-metric">${p.metric}</span>
            </div>
            <h3>${p.title[currentLang]}</h3>
            <p>${p.desc[currentLang]}</p>
            <div class="chip-row">${chips}</div>
            ${repoLink}
          </article>
        `;
      })
      .join("");
  }

  // --------------------------------------------------------------------------
  // Language & Theme
  // --------------------------------------------------------------------------
  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem(STORAGE_LANG, lang);
    document.documentElement.lang = lang;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      const val = I18N[lang][key];
      if (!val) return;
      if (val.includes("<")) el.innerHTML = val;
      else el.textContent = val;
    });

    renderProjects();
    renderShapBars();
    drawRocCanvas();
    if (latestLisa) {
      document.getElementById("moran-slope").textContent = `${I18N[currentLang].slope_prefix} ${latestLisa.I.toFixed(3)}`;
      const zScore = latestLisa.zScore;
      const regimeEl = document.getElementById("moran-regime");
      if (zScore >= 1.96) regimeEl.textContent = I18N[currentLang].regime_cluster;
      else if (zScore <= -1.96) regimeEl.textContent = I18N[currentLang].regime_disperse;
      else regimeEl.textContent = I18N[currentLang].regime_random;
    }
  }

  function applyTheme(theme) {
    const t = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem(STORAGE_THEME, t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#0B1320" : "#F4F7FB");
    // Redraw canvases with updated theme tokens
    drawRocCanvas();
    drawMoranScatter();
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { toast.hidden = true; }, 2200);
  }

  // --------------------------------------------------------------------------
  // Initialization & Event Binding
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem(STORAGE_THEME) || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);

    document.getElementById("current-year").textContent = String(new Date().getFullYear());

    // Theme toggle
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });

    // Language toggle
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });

    // Mobile menu
    const menuBtn = document.getElementById("menu-toggle");
    const nav = document.getElementById("site-nav");
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Copy email buttons
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy;
        try {
          await navigator.clipboard.writeText(text);
          showToast(I18N[currentLang].copied_toast);
        } catch {
          showToast(text);
        }
      });
    });

    // Lab tabs
    document.querySelectorAll(".lab-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        document.querySelectorAll(".lab-tab").forEach((t) => {
          const isAct = t === tab;
          t.classList.toggle("is-active", isAct);
          t.setAttribute("aria-selected", String(isAct));
        });
        document.querySelectorAll(".lab-panel").forEach((p) => {
          const match = p.id === `panel-${target}`;
          p.hidden = !match;
          p.classList.toggle("is-active", match);
        });
        // Redraw when panel becomes visible so dimensions are exact
        requestAnimationFrame(() => {
          if (target === "roc") drawRocCanvas();
          else drawMoranScatter();
        });
      });
    });

    // ROC controls
    document.querySelectorAll(".model-toggles .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeModel = btn.dataset.model;
        document.querySelectorAll(".model-toggles .pill-btn").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        renderShapBars();
        drawRocCanvas();
      });
    });

    document.getElementById("threshold-slider").addEventListener("input", drawRocCanvas);
    document.getElementById("prevalence-slider").addEventListener("input", drawRocCanvas);

    // LISA presets
    document.querySelectorAll(".preset-row .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".preset-row .pill-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        loadPreset(btn.dataset.preset);
      });
    });

    // Project filters
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderProjects();
      });
    });

    // Initial render
    loadPreset("hotspot");
    applyLanguage(currentLang);
    applyTheme(savedTheme);

    // Debounced resize handler for responsive canvases
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        drawRocCanvas();
        drawMoranScatter();
      }, 120);
    });
  });
})();
