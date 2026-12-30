export function sameOrigin(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? url.host;
  return (
    !!origin &&
    origin === url.protocol + "//" + host &&
    /^https?:$/.test(url.protocol)
  );
}
