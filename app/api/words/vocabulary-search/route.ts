import { proxyAuthenticatedRequest } from "@/lib/server-api-proxy";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body.word !== "string" || !body.word.trim()) {
    return Response.json(
      { message: "Word is required", errors: { word: "Word is required" } },
      { status: 422 }
    );
  }

  return proxyAuthenticatedRequest(request, "/api/v1/words/vocabulary-search", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
