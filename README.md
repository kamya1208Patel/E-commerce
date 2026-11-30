# ShopEase

ShopEase is a responsive storefront for everyday essentials. Browse or search the catalog, open product details, adjust your cart, and sign in to place a cash-on-delivery order. Order confirmation and order history are available in your account.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, JavaScript, CSS, React Router, Lucide, Vite |
| Backend | Java 17+, Spring Boot 3.5, Spring Web, Bean Validation, Spring Data MongoDB, BCrypt |
| Database | MongoDB, with separate collections for products, users, and orders |
| Build tools | npm and Maven |

## Screenshot

   ![ShopEase screenshot](image/Frd.png)

## Folder structure

```text
Ecommerce/
├── .env                       Shared local configuration (ignored by Git)
├── .env-example               Shared configuration template
├── .gitignore
├── README.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js          Reads root .env and proxies /api to Spring Boot
│   └── src/
│       ├── App.jsx             Navigation, routes, session and cart state
│       ├── main.jsx
│       ├── assets/             Local hero and product photos
│       ├── components/         Catalog, product, account, cart, and order screens
│       ├── service/            API client, currency formatting, and cart storage
│       └── style/              Responsive storefront styles
└── backend/
    ├── pom.xml
    └── src/main/
        ├── java/com/shopease/
        │   ├── ShopEase.java    Application entry point and starter catalog
        │   ├── controller/     REST endpoints and API error handling
        │   ├── model/          MongoDB documents
        │   ├── repository/     MongoDB queries
        │   └── service/        Account and order logic
        └── resources/
            └── application.properties
```

## Run locally

Install JDK 17 or later, Maven 3.9+, Node.js 20.19+ or 22+, and MongoDB. Run the commands from the project root unless shown otherwise.

1. If the root `.env` is missing, copy the template.

   ```powershell
   Copy-Item .env-example .env
   ```

   | Variable | Local default |
   | --- | --- |
   | `MONGODB_URI` | `mongodb://127.0.0.1:27017/shopease` |
   | `SERVER_PORT` | `18080` |
   | `VITE_PORT` | `5173` |
   | `SESSION_COOKIE_SECURE` | `false` (set to `true` when serving over HTTPS) |

2. Start the MongoDB service. If MongoDB is installed without a service, use a dedicated terminal.

   ```powershell
   New-Item -ItemType Directory -Force .data/mongo
   mongod --dbpath .data/mongo --bind_ip 127.0.0.1 --port 27017
   ```

3. Start Spring Boot in another terminal. On startup it adds three starter products if their IDs are missing.

   ```powershell
   mvn -f backend/pom.xml spring-boot:run
   ```

4. Start the frontend in a third terminal.

   ```powershell
   cd frontend
   npm ci
   npm run dev
   ```

5. Open [ShopEase on localhost](http://localhost:5173/). Create an account from the Account menu, add a product, and place an order. Checkout accepts an Indian six-digit PIN code and mobile number. Use test details on a local installation.

Use `npm.cmd` and `mvn.cmd` in PowerShell if their script aliases are blocked. On macOS or Linux, copy the template with `cp .env-example .env` and create the data directory with `mkdir -p .data/mongo`.

## How checkout works

The cart is saved in the current browser. Products, user accounts, and order records are stored in MongoDB. Passwords are hashed with BCrypt and a server session is tracked using an HTTP-only cookie. Each order records the shipping address, quantities, and prices at purchase time. The backend calculates the total from the catalog and protects orders by account. Cash on delivery is the available payment method.

## Build commands

```powershell
mvn -f backend/pom.xml package
npm --prefix frontend run build
```

Maven produces an executable JAR in `backend/target/`. Vite builds the frontend into `frontend/dist/`. If serving the build, configure your web server to serve the frontend, route `/api/*` to Spring Boot on the same origin, and return `index.html` for frontend routes such as `/products/wireless-headphones`.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Backend reports a MongoDB timeout | Start MongoDB and check the hostname, port, credentials, and database name in `MONGODB_URI`. For Atlas, confirm your network has access. |
| Vite reports an API proxy error | Confirm Spring Boot is running, then open [the catalog API](http://localhost:18080/api/products) using your configured backend port. Restart Vite after changing the root `.env`. |
| Port already in use | Change `SERVER_PORT` or `VITE_PORT` in the root `.env` and restart both development servers. |
| Sign-in does not persist locally | Use the frontend URL consistently and allow cookies. Keep `SESSION_COOKIE_SECURE=false` on local HTTP. A backend restart clears active sign-ins. |
| Dependency download fails | Check access to npm and Maven Central. If your Maven cache is read-only, run `mvn "-Dmaven.repo.local=.data/maven" -f backend/pom.xml package`. |
| Checkout rejects shipping information | Enter a six-digit Indian PIN code and a ten-digit mobile number beginning with 6–9. The mobile number may include the `+91` prefix. |

