import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

function applyAdminManifestIfNeeded(html: string, reqPath: string): string {
  if (!/^\/admin(\/|$)/i.test(reqPath)) return html;
  return html
    .replace(
      /<link\s+rel="manifest"\s+href="[^"]*"\s*\/?>/i,
      '<link rel="manifest" href="/educaia-admin.webmanifest" />'
    )
    .replace(
      /<title>[^<]*<\/title>/i,
      "<title>Educa-IA Admin — Suporte e Licenças</title>"
    );
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = applyAdminManifestIfNeeded(template, req.originalUrl || url);
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  app.use("*", (req, res) => {
    const indexPath = path.resolve(distPath, "index.html");
    const targetUrl = String(req.originalUrl || req.baseUrl || req.path || "");
    if (/^\/admin(\/|\?|#|$)/i.test(targetUrl)) {
      try {
        const rawHtml = fs.readFileSync(indexPath, "utf-8");
        res.status(200).set({ "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }).send(
          applyAdminManifestIfNeeded(rawHtml, targetUrl)
        );
        return;
      } catch {
        // fallback abaixo
      }
    }
    res.sendFile(indexPath);
  });
}
