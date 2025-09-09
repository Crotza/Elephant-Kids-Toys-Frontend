# 🐘 Elephant Kids Toys – Frontend (Angular)

This is the **frontend** of the Elephant Kids Toys e-commerce platform, built with **Angular** and **TypeScript**.  
It delivers a themed, responsive, and multilingual user experience for browsing toys, managing orders, and handling admin operations.

---

## ✨ Features

### 🎨 UI/UX
- Responsive design (mobile-first, grid layouts).
- Sidebar menu with hide/show toggle.
- Minimalist, space-themed style inspired by Merci Milo.

### 🌐 Internationalization (i18n)
- **ngx-translate** integration.
- JSON translation files (`en.json`, `pt-br.json`).
- Implemented with the `translate` pipe (`{{ 'KEY' | translate }}`).

### 🛍️ E-commerce Modules
- **Product Catalog** – browse toys, filter, and view details.
- **Orders** – list, details, and management.
- **Customers** – registration and profile integration with backend.
- **Admin Panel** – CRUD for users, roles, and products.

### ⚙️ Angular Features
- Angular **standalone components** and services.
- Component communication with `@Input()` and `@Output()`.
- Angular **routing** for navigation.
- **DatePipe** for localized date formatting.
- **Unit tests** for services and components.

---

## 🛠️ Tech Stack

- **Angular 17+**, **TypeScript**
- **Angular Material** (UI components)
- **ngx-translate** (i18n)
- **SCSS** (styling)
- **RxJS** (state & async ops)
- **Jasmine + Karma** (testing)
- **Docker** (deployment)

---

## 📁 Project Structure (high-level)

```
frontend-drive/
├── src/
│   ├── app/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Feature pages (Catalog, Orders, Admin)
│   │   ├── services/          # API integration services
│   │   └── translate/         # i18n JSON files
│   ├── assets/                # Images, icons, styles
│   └── environments/          # environment.ts (safe config)
├── angular.json               # Angular CLI config
├── package.json               # Dependencies & scripts
├── tsconfig.json              # TypeScript config
└── Dockerfile                 # Containerization
```

---

## ⚙️ Configuration

Environment configs are stored in `src/environments/`.  
Use **placeholders only**, and keep real API URLs in a `.env` file or CI/CD secrets.

Example `environment.ts`:

```ts
export const environment = {
  production: false,
  apiBaseUrl: "http://localhost:8080"
};
```

---

## 🚀 Running Locally

### Prerequisites
- Node.js 18+
- npm or yarn
- Angular CLI

### Steps
```bash
# 1. Install dependencies
npm install

# 2. Run dev server
npm start
# App → http://localhost:4200

# 3. Build production
npm run build
```

---

## 🧪 Running Tests
```bash
npm test
```

---

## 📦 Docker Deployment
```bash
# Build image
docker build -t elephant-toys-frontend .

# Run container
docker run -p 4200:80 elephant-toys-frontend
```

---

## 📄 License
This project is licensed under the MIT License.
