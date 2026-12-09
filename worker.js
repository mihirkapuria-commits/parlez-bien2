export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Small database connectivity check. This confirms the D1 binding is
    // available without changing student data.
    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        const result = await env.DB.prepare("SELECT 1 AS ok").first();
        return Response.json({
          status: "ok",
          database: result?.ok === 1 ? "connected" : "unavailable"
        });
      } catch (error) {
        return Response.json(
          { status: "error", database: "unavailable" },
          { status: 500 }
        );
      }
    }

    // The full application API (authentication, Gemini, student records,
    // trials and payments) will be implemented in subsequent backend work.
    if (url.pathname.startsWith("/api/")) {
      return Response.json(
        { error: "This API endpoint has not been implemented yet." },
        { status: 501 }
      );
    }

    return env.ASSETS.fetch(request);
  }
};
