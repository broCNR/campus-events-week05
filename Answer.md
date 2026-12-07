# Name: CHEA SOMANARATH

# ID:e20230356

# Gr: I4-GIC-A
## 1. Refreshing on /events/2
In development, the Vite dev server answered the request. It falls back to serving `index.html` for any path that isn't a real file, so Vue Router can read the URL and show the right page. In production, the web server (Nginx, Netlify, Apache, etc.) must do the same fallback to `index.html` for unknown routes (for example `try_files $uri /index.html;`). Otherwise a refresh on `/events/2` returns a 404.

## 2. Guard on /events/new
Yes, a student can still create an event. The guard only runs in the browser, so they can send `POST /events` directly with curl, Postman or the browser console, or edit the front-end code. The server/API must enforce this itself by checking the user's authentication and role on every create, update and delete request, and returning 401/403 for non-admins.

## 3. watch with immediate: true vs onMounted
When the user navigates from `/events/2` to `/events/3`, Vue Router reuses the same component instance, so `onMounted` does not run again. The page would keep showing the old event while the URL says a different one. The watch on `id` re-fetches whenever the param changes, and `immediate: true` also makes it run on the first load.

## 4. storeToRefs vs destructuring
Destructuring `const { events } = store` copies the current value once, so the variable is a plain, non-reactive value that never updates when the store changes. `storeToRefs(store)` turns the store's state and getters into refs that stay linked to the store, so the template re-renders when `events` changes. (Actions can be destructured directly, since they are just functions.)

## 5. Booking: POST then PATCH
If the PATCH fails, the booking is saved but `booked` is never increased, so the data becomes inconsistent. The event shows free seats that are really taken, which allows overbooking, and retrying the whole flow could create a duplicate booking. The server should do both steps in one atomic operation, for example a single `POST /bookings` endpoint that checks capacity, inserts the booking and increments `booked` inside a database transaction, so either both succeed or both are rolled back.