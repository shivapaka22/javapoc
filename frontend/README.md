# Company Employee UI

React + TypeScript + Vite client for the Spring Boot employee REST API.

## Run

1. Start MongoDB and seed the `company` database with `../src/main/resources/seed-company.js`.
2. From the project root, start the backend with `mvn spring-boot:run`.
3. In this directory, install packages and start Vite:

   ```sh
   npm install
   npm run dev
   ```

4. Open <http://localhost:5173>.

Vite proxies `/api` requests to `http://localhost:8080`, so no browser CORS setup is needed for local development. The UI supports employee listing, search, detail view, create, update, and delete. Skills, projects, and payroll records can be edited as JSON arrays in the form.
