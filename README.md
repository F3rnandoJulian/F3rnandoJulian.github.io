# Portafolio Profesional — Claudio Fernando Julián Rodríguez

Sitio estático de **cero dependencias externas** listo para publicarse en **GitHub Pages** (`index.html`, `styles.css`, `app.js`, `.nojekyll`).

## Características principales

- **Identidad visual ejecutiva:** Tema oscuro por defecto (`#0B1320`, acentos `#38BDF8` y `#34D399`) con conmutador a tema claro y soporte de impresión.
- **Bilingüe ES / EN:** Selector de idioma completo persistido en `localStorage`.
- **Laboratorio Cuantitativo Interactivo:**
  - **Curva ROC & Umbral (SHAP):** Comparativa interactiva parametrizada a los AUC verificados (`RF = 0.9352`, `XGBoost = 0.9322`, `Logit = 0.8449`) con control de umbral `τ`, tasa base simulada `π` y bloques conceptuales SHAP/OR.
  - **Simulador Espacial LISA (8×8):** Matriz de contigüidad Queen estandarizada por filas (`W`) con cálculo en tiempo real del **I de Moran Global**, *z-score* normal, clasificación local de Anselin (`HH`, `LL`, `HL`, `LH`, `NS`) y **Diagrama de Dispersión de Moran** (`zᵢ` vs `Wzᵢ`).
- **Portafolio filtrable (13 proyectos)**, **Investigación Científica y Congresos** (XV CLATSE & Revista UNT), **Experiencia y Certificaciones** (OPMI/GORE La Libertad, UNT, IBM SkillsBuild, UNI OTI) y **Stack Técnico**.

## Vista previa local

Puedes abrir directamente `index.html` o levantar un servidor estático rápido desde PowerShell:

```powershell
Set-Location 'C:\Users\ferna\.gemini\antigravity\scratch\portafolio-fernando-julian'
python -m http.server 8000
```

Luego visita `http://localhost:8000/`.

## Publicación en GitHub Pages

Antes de publicar, asegúrate de iniciar sesión con **tu cuenta personal** de GitHub en `gh` (el script bloquea la ejecución si detecta la cuenta institucional `SGPMI`, salvo que se indique `-Force` explícitamente):

```powershell
gh auth login
.\deploy_github_pages.ps1 -GitHubUser "tu-usuario-personal"
```

### Parámetros de `deploy_github_pages.ps1`

| Parámetro | Obligatorio | Descripción |
| --- | --- | --- |
| `-GitHubUser` | Sí | Tu usuario personal de GitHub. |
| `-RepoName` | No | Nombre del repositorio. Por defecto: `<GitHubUser>.github.io`. |
| `-Force` | No | Permite continuar si el usuario autenticado es `SGPMI` (no recomendado). |

El script realiza automáticamente:
1. Validación de `gh auth status` y coincidencia con `-GitHubUser`.
2. Reemplazo del marcador `TU_USUARIO_GITHUB` en `index.html` y commit local si hubo cambios.
3. Creación del repositorio público (o conexión si ya existe) y `git push -u origin main`.
4. Activación de GitHub Pages en la rama `main` (`/`).
5. Impresión de la URL pública final (`https://<GitHubUser>.github.io/` o `https://<GitHubUser>.github.io/<RepoName>/`).
