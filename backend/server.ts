import "./env";
import express, {
  type Request as ExpressRequest,
  type Response as ExpressResponse,
} from "express";
import * as adminMe from "./routes/admin/me/route";
import * as adminOrders from "./routes/admin/orders/route";
import * as adminOrder from "./routes/admin/orders/[id]/route";
import * as adminProducts from "./routes/admin/products/route";
import * as adminProduct from "./routes/admin/products/[id]/route";
import * as adminStats from "./routes/admin/stats/route";
import * as authAdminLogin from "./routes/auth/admin-login/route";
import * as authForgotPassword from "./routes/auth/forgot-password/route";
import * as authLogin from "./routes/auth/login/route";
import * as authLogout from "./routes/auth/logout/route";
import * as authMe from "./routes/auth/me/route";
import * as authRegister from "./routes/auth/register/route";
import * as authResetPassword from "./routes/auth/reset-password/route";
import * as categories from "./routes/categories/route";
import * as orders from "./routes/orders/route";
import * as product from "./routes/products/[id]/route";
import * as products from "./routes/products/route";
import * as wishlist from "./routes/wishlist/route";
import { withRequestCookies } from "./lib/next-compat";

const app = express();
app.use(express.json());

function adapt<T extends Record<string, string> = Record<string, string>>(
  handler: (
    request: Request,
    context: { params: Promise<T> }
  ) => Promise<Response>
) {
  return async (
    request: ExpressRequest,
    response: ExpressResponse,
    next: (error?: unknown) => void
  ) => {
    try {
      const headers = new Headers();

      for (const [name, value] of Object.entries(request.headers)) {
        if (name === "content-length" || name === "host" || value === undefined) continue;
        headers.set(name, Array.isArray(value) ? value.join(", ") : value);
      }

      const hasBody = request.method !== "GET" && request.method !== "HEAD";
      const body = hasBody && request.body !== undefined ? JSON.stringify(request.body) : undefined;
      if (body && !headers.has("content-type")) {
        headers.set("content-type", "application/json");
      }

      const requestUrl = `${request.protocol}://${request.get("host") ?? "localhost"}${request.originalUrl}`;
      const apiRequest = new Request(requestUrl, {
        method: request.method,
        headers,
        body,
      });
      const params = Object.fromEntries(
        Object.entries(request.params).map(([key, value]) => [
          key,
          Array.isArray(value) ? value.join("/") : value,
        ])
      ) as T;
      const context = { params: Promise.resolve(params) };
      const result = await withRequestCookies(request.headers.cookie, () =>
        handler(apiRequest, context)
      );

      result.headers.forEach((value, name) => {
        if (name !== "set-cookie") response.setHeader(name, value);
      });

      const setCookie = result.headers.get("set-cookie");
      if (setCookie) response.setHeader("set-cookie", setCookie);

      response.status(result.status).send(Buffer.from(await result.arrayBuffer()));
    } catch (error) {
      next(error);
    }
  };
}

app.get("/api/products", adapt(products.GET));
app.get("/api/products/:id", adapt(product.GET));
app.get("/api/categories", adapt(categories.GET));
app.post("/api/auth/register", adapt(authRegister.POST));
app.post("/api/auth/admin-login", adapt(authAdminLogin.POST));
app.post("/api/auth/login", adapt(authLogin.POST));
app.get("/api/auth/me", adapt(authMe.GET));
app.post("/api/auth/logout", adapt(authLogout.POST));
app.post("/api/auth/forgot-password", adapt(authForgotPassword.POST));
app.post("/api/auth/reset-password", adapt(authResetPassword.POST));
app.get("/api/orders", adapt(orders.GET));
app.post("/api/orders", adapt(orders.POST));
app.get("/api/wishlist", adapt(wishlist.GET));
app.post("/api/wishlist", adapt(wishlist.POST));
app.get("/api/admin/me", adapt(adminMe.GET));
app.get("/api/admin/stats", adapt(adminStats.GET));
app.get("/api/admin/products", adapt(adminProducts.GET));
app.post("/api/admin/products", adapt(adminProducts.POST));
app.get("/api/admin/products/:id", adapt(adminProduct.GET));
app.put("/api/admin/products/:id", adapt(adminProduct.PUT));
app.get("/api/admin/orders", adapt(adminOrders.GET));
app.patch("/api/admin/orders/:id", adapt(adminOrder.PATCH));

app.use(
  (
    error: unknown,
    _request: ExpressRequest,
    response: ExpressResponse,
    _next: (error?: unknown) => void
  ) => {
    void _next;
    console.error("Backend request failed:", error);
    response.status(error instanceof SyntaxError ? 400 : 500).json({
      error: error instanceof SyntaxError ? "Invalid JSON" : "Internal server error",
    });
  }
);

const port = Number(process.env.BACKEND_PORT ?? 4000);
app.listen(port, () => {
  console.log(`Express API listening on http://localhost:${port}`);
});