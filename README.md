# BROCODE Digital

> **"We Build What's Next."** — Websites. Android Apps. Digital Solutions.

Official agency website and inquiry backend for **BROCODE Digital** — a futuristic, minimal, 3D-driven digital development studio focused on Website Development, Android Applications, and Custom Software Solutions.

---

## Project Structure

```text
Brocode/
├── frontend/                  # Minimal 3D studio frontend (zero build step)
│   ├── index.html             # Semantic HTML5, SEO & Open Graph metadata
│   ├── css/
│   │   └── styles.css         # Dark studio design system & responsive layouts
│   ├── js/
│   │   ├── config.js          # Editable contact details & API endpoint URL
│   │   ├── data.js            # Services, concept demos & legal modal content
│   │   ├── scene3d.js         # Interactive Three.js 3D </> chrome sculpture
│   │   ├── motion.js          # GSAP + ScrollTrigger cinematic animations
│   │   └── main.js            # Navigation, modals, form validation & API
│   ├── assets/
│   │   └── favicon.svg        # Original </> BROCODE SVG favicon
│   ├── robots.txt
│   └── sitemap.xml
├── backend/                   # Java 21 / Spring Boot 3 REST API + PostgreSQL
│   ├── pom.xml
│   ├── .env.example           # Environment variable template (no real secrets)
│   └── src/main/
│       ├── java/com/brocode/digital/
│       │   ├── BrocodeDigitalApplication.java
│       │   ├── config/SecurityConfig.java
│       │   ├── controller/InquiryController.java
│       │   ├── dto/InquiryRequest.java
│       │   ├── dto/InquiryResponse.java
│       │   ├── entity/Inquiry.java
│       │   ├── exception/GlobalExceptionHandler.java
│       │   ├── repository/InquiryRepository.java
│       │   └── service/InquiryService.java
│       └── resources/
│           ├── application.properties
│           └── db/schema.sql
├── .gitignore
├── .gitattributes
└── README.md
```

---

## 1. Running the Frontend Locally

No build step or Node.js is required.

```powershell
cd frontend
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

---

## 2. Customizing Contact Details

Update placeholders in [`frontend/js/config.js`](frontend/js/config.js):
- `contact.email` (and set `emailIsPlaceholder: false`)
- `contact.phoneDisplay` and `contact.phoneHref`
- `contact.whatsappNumber` (digits only with country code, e.g. `"919876543210"`)
- `contact.instagramUrl` and `contact.instagramHandle`
- `contact.linkedinUrl` and `contact.linkedinHandle`
- `apiEndpoint` (replace with your HTTPS backend URL in production)

> **Security:** Never commit real credentials, passwords, or `.env` files to Git.

---

## 3. Running the Backend (Spring Boot + PostgreSQL)

### Prerequisites
- Java 21+ (OpenJDK Temurin)
- Maven 3.9+
- PostgreSQL 15+

### Create Database
```sql
CREATE DATABASE brocode_digital;
```

### Set Environment Variables
Refer to `backend/.env.example`:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/brocode_digital"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_postgres_password"
$env:ADMIN_USERNAME="brocode_admin"
$env:ADMIN_PASSWORD="your_strong_admin_password"
$env:CORS_ALLOWED_ORIGINS="http://localhost:8000,http://127.0.0.1:8000"
```

### Start Server
```powershell
cd backend
mvn spring-boot:run
```

### API Endpoints
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/inquiries` | Public | Validate & store a project inquiry |
| `GET` | `/api/inquiries/health` | Public | Health check |
| `GET` | `/api/inquiries` | Admin (HTTP Basic) | List inquiries (newest first) |

---

## 4. Notes
- The **Three.js 3D sculpture** (`scene3d.js`) uses a procedural studio environment map and automatically falls back to a lightweight CSS 3D visual on small mobile viewports, low-core devices, or `prefers-reduced-motion`.
- **GSAP + ScrollTrigger** (`motion.js`) powers scroll reveals, clip-path unveils, parallax, and magnetic CTAs, and skips automatically when `prefers-reduced-motion` is enabled.
- Founder portrait frames (`HV` / `RV`) are ready for real photos whenever available.
- All three portfolio items are clearly labelled **Concept Project / BROCODE Demo**.

---

## 5. Deployment
- **Frontend:** Deploy `frontend/` to Vercel, Netlify, Cloudflare Pages, or GitHub Pages. Update `sitemap.xml` and `robots.txt` with your production domain.
- **Backend:** Run `mvn clean package -DskipTests` and deploy the JAR to Render, Railway, Fly.io, AWS, or any Java host with managed PostgreSQL and environment variables configured.
