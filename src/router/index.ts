import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
  type RouterHistory,
} from "vue-router";
import { useSessionStore } from "../stores/session";
import EventsPage from "../pages/EventsPage.vue";

declare module "vue-router" {
  interface RouteMeta {
    organiserOnly?: boolean;
  }
}

export const routes = [
  { path: "/", name: "events", component: EventsPage },
  {
    path: "/events/new",
    name: "event-new",
    component: () => import("../pages/NewEventPage.vue"),
    meta: { organiserOnly: true },
  },
  {
    path: "/events/:id(\\d+)",
    name: "event-detail",
    component: () => import("../pages/EventDetailPage.vue"),
    props: true,
  },
  {
    path: "/my-bookings",
    name: "my-bookings",
    component: () => import("../pages/MyBookingsPage.vue"),
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("../pages/NotFoundPage.vue"),
  },

  // Question: why must "/events/new" come before "/events/:id" if :id had no (\\d+)?
  // id(\\d+) only matches digits, so "/events/new" can never be read as an id and "/events/abc" falls through to the 404 route.
  //Without the (\\d+), "new" would match :id; Vue Router 4 would still prefer the static route, but older routers (v3, Express) use first match, so the static route must be listed first there.
];

export function makeRouter(history: RouterHistory = createWebHistory()) {
  const router = createRouter({ history, routes });
  router.beforeEach((to) => {
    if (to.meta.organiserOnly && !useSessionStore().isOrganiser) {
      return { name: "events", query: { denied: "1" } };
    }
  });

  return router;
}
