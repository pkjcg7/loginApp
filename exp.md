# Orbit Dashboard: Project Explanation

## What this project is

Orbit Dashboard is a single-page web application built with Vue 3. Vite provides the development server and production build, while Vue Router handles navigation between pages. It has a sign-up and sign-in flow, plus three dashboard pages that display sample users, posts, and comments.

Despite using Node.js tooling, this project does not have a Node.js application server or database. The application runs in the browser. Account information and the sign-in session are stored in that browser's local storage; table data is fetched from JSONPlaceholder.

## Technology

- **Vue 3** builds the interface from reusable single-file components (`.vue` files).
- **Vue Router** maps URLs to pages and prevents signed-out visitors from opening dashboard pages.
- **Vite** runs the local development server and bundles the app for production.
- **JSONPlaceholder** provides free sample data for the tables.
- **Browser local storage** retains demo account records and the current session on that browser and site origin.

## Project layout

```text
index.html                 HTML entry point
vite.config.js             Vite configuration with the Vue plugin
src/
  main.js                  Creates the Vue app and installs the router
  App.vue                  Shared navigation and sign-out action
  auth.js                  Registration, password verification, and session storage
  router.js                Routes and authentication guards
  style.css                Shared responsive styles
  views/
    AuthView.vue           Sign-up and sign-in screens
    DataTableView.vue      Users, posts, and comments tables
    NotFoundView.vue       Unknown-route page
```

## Starting the project

Install dependencies and run the local development server:

```sh
npm install
npm run dev
```

Vite prints a local URL in the terminal. Open that URL in a browser. To create a production bundle instead, run:

```sh
npm run build
```

The generated static files are placed in `dist/`.

## Account and sign-in flow

1. A visitor opens `/login`. If there is no saved session, the sign-in form is shown.
2. A new visitor follows the sign-up link to `/signup`, then enters a username, password, and matching confirmation.
3. The form checks that the passwords match. `auth.js` trims and lowercases the username and checks that it is not already registered.
4. A new random salt is generated for the account. The password is processed with the browser's Web Crypto API using PBKDF2, SHA-256, and 120,000 iterations. The username, salt, and derived password hash are saved under the `orbit-dashboard-users` local-storage key; the plain-text password is not saved.
5. After successful registration, the page displays an account-created confirmation and a **Sign in** button. Registration does not create a session or send the user to the dashboard.
6. The user clicks **Sign in**, enters their credentials on `/login`, and submits the form. The app finds the saved account and hashes the submitted password using that account's salt. If the hash matches, it stores the signed-in username under `orbit-dashboard-session`.
7. The router sends the signed-in user to the requested dashboard route, or to `/users` by default. If the username is missing or the password is wrong, the app displays an error instead.
8. **Sign out** removes the session entry. It does not delete the registered account, so the user can sign in again later.

Usernames are case-insensitive because they are normalized to lowercase before saving and looking up accounts.

## Routes and dashboard data

| Route | Page | Data source |
| --- | --- | --- |
| `/login` | Sign-in form | Local account storage |
| `/signup` | Sign-up form | Local account storage |
| `/users` | Users table | `https://jsonplaceholder.typicode.com/users` |
| `/posts` | Posts table | `https://jsonplaceholder.typicode.com/posts` |
| `/comments` | Comments table | `https://jsonplaceholder.typicode.com/comments` |

The dashboard routes require a saved session. When a signed-out visitor tries to open one, the router redirects them to sign in and remembers the requested URL. After a successful sign-in, they are sent to that URL. Signed-in users visiting a sign-in or sign-up route are redirected to `/users`.

The shared `DataTableView.vue` component selects the API endpoint and columns based on the route. It fetches the selected collection, shows loading and error states, and provides a search field that matches text in any displayed column. Results are filtered as the user types, and the current page resets to the first page whenever the search changes. Pagination displays eight rows at a time.

## Important security limitation

This is a front-end demonstration, not production authentication. Local storage can be read or changed by the person using the browser, and client-side route guards do not protect server-side resources. Hashing passwords is better than storing them as plain text, but it does not make browser-only authentication safe for real accounts. A production system should authenticate on a trusted server, store password hashes in a protected database using an appropriate password-hashing scheme, and authorize access on the server.
