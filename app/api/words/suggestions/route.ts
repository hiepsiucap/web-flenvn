import { fetchWithTimeout } from "@/lib/fetch-with-timeout";

async function getAccessToken(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  const cookieToken = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("access_token="))
    ?.replace("access_token=", "");

  return cookieToken ?? request.headers.get("authorization")?.replace("Bearer ", "");
}

async function parseBackendResponse(response: Response) {
  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    return response.json();
  }

  return { message: await response.text() };
}

export async function GET(request: Request) {
  const token = await getAccessToken(request);

  if (!token) {
    return Response.json({ message: "Please sign in again" }, { status: 401 });
  }

  const source = new URL(request.url);
  const backendUrl = new URL(
    "/api/v1/words/suggestions",
    process.env.API_BASE_URL ?? "http://localhost:5000"
  );
  for (const key of ["status", "limit"]) {
    const value = source.searchParams.get(key);
    if (value) backendUrl.searchParams.set(key, value);
  }

  const backendResponse = await fetchWithTimeout(backendUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseBackendResponse(backendResponse);

  return Response.json(data, { status: backendResponse.status });
}
