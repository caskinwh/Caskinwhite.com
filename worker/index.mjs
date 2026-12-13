const types = {
  css: "text/css; charset=utf-8",
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  svg: "image/svg+xml",
  txt: "text/plain; charset=utf-8",
  webp: "image/webp",
  woff2: "font/woff2",
};

const feedback = new Map([
  ["success", "You’re on the list. Thanks for signing up."],
  ["invalid", "Enter a valid email address and try again."],
  ["retry", "Sign-up couldn’t be saved. Please try again in a moment."],
]);

function feedbackRedirect(status) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: `/community/?signup=${status}#monthly-newsletter`,
      "Cache-Control": "no-store",
    },
  });
}

async function subscribe(request, db) {
  if (request.headers.get("Sec-Fetch-Site") === "cross-site") {
    return new Response("Forbidden", { status: 403 });
  }
  if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded")) {
    return feedbackRedirect("invalid");
  }
  if (!request.body) return feedbackRedirect("invalid");

  let data = "";
  const reader = request.body.pipeThrough(new TextDecoderStream()).getReader();
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    if (data.length + chunk.value.length > 2048) {
      await reader.cancel();
      return feedbackRedirect("invalid");
    }
    data += chunk.value;
  }

  const email = new URLSearchParams(data).get("email")?.trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
    return feedbackRedirect("invalid");
  }

  try {
    await db.prepare("INSERT INTO newsletter_subscribers (email) VALUES (?) ON CONFLICT(email) DO NOTHING")
      .bind(email).run();
    return feedbackRedirect("success");
  } catch {
    return feedbackRedirect("retry");
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (pathname === "/community/subscribe" && request.method === "POST") {
      return subscribe(request, env.DB);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }
    if (pathname === "/work" || pathname === "/community") {
      return Response.redirect(new URL(pathname + "/" + url.search, url), 308);
    }

    const file = pathname.endsWith("/") ? pathname + "index.html" : pathname;
    if (!Object.hasOwn(assets, file)) return new Response("Not found", { status: 404 });

    const type = types[file.split(".").at(-1)] ?? "application/octet-stream";
    const headers = { "Content-Type": type, "X-Content-Type-Options": "nosniff" };
    if (request.method === "HEAD") return new Response(null, { headers });

    const bytes = Uint8Array.from(atob(assets[file]), (character) => character.charCodeAt(0));
    const message = file === "/community/index.html" && feedback.get(url.searchParams.get("signup"));
    if (message) {
      headers["Cache-Control"] = "no-store";
      const html = new TextDecoder().decode(bytes);
      return new Response(html.replace("<!-- newsletter-status -->", `<p role="status">${message}</p>`), { headers });
    }
    return new Response(bytes, { headers });
  },
};
