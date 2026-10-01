async function parseJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

export async function adminBackend<T>(
  path: string,
  init?: RequestInit,
): Promise<{ ok: boolean; status: number; json: T }> {
  const response = await fetch(`/api/admin/backend/${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const json = await parseJson<T>(response);
  return { ok: response.ok, status: response.status, json };
}
