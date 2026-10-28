# Counter POS backend

This Express API handles Supabase sign-in, verifies the current session, and signs out the current device. Supabase Auth session cookies are `HttpOnly`, so React does not read or save authentication tokens.

## Start the API locally

1. Open a terminal in this `backend` folder.
2. Run `npm install` once.
3. Copy `.env.example` to `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

4. In `.env`, replace `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` with the values from your Supabase project's API settings.
5. Run `npm run dev`.
6. In another terminal, run `npm run dev` from the React project folder.

Vite forwards `/api` requests to Express on port `3001` during development. Keep `.env` private. Sign-in does not need a Supabase service-role or secret key.

## API routes

- `GET /api/health` checks that the API is running.
- `GET /api/auth/session` returns the signed-in user, or `null`.
- `POST /api/auth/sign-in` checks an email and password.
- `POST /api/auth/sign-out` ends the current device's session.

Use the exported `requireAuth` middleware on future API routes that read or change business data. Hiding a React page alone does not secure its data API.

Registration is handled by POST /api/auth/sign-up. Supabase may require the new user to confirm their email before signing in.


## Workspace applications

- `POST /api/business-applications` submits a signed-in, email-confirmed user's workspace details for administrator review.
- The endpoint creates the business and owner membership in one Supabase transaction and marks it pending review.
- The database policies restrict the pending application and owner membership to the signed-in account.
- The SQL applied to the connected Supabase project is recorded in `backend/sql/` for reference.
