const APP_ROUTE_SEGMENTS = new Set(["anime", "tv", "movies"]);

export function appBasePath(pathname: string): string {
  const parts = pathname.split("/").filter((segment) => segment.length > 0);
  const last = parts[parts.length - 1];
  if (last && APP_ROUTE_SEGMENTS.has(last)) {
    parts.pop();
  }
  return parts.length === 0 ? "/" : `/${parts.join("/")}/`;
}

export function publicAsset(fileName: string, pathname = "/"): string {
  const currentParts = pathname.split("/").filter((segment) => segment.length > 0);
  const baseParts = appBasePath(pathname).split("/").filter((segment) => segment.length > 0);
  const up = currentParts.length - baseParts.length;
  if (up <= 0) {
    return `./${fileName}`;
  }
  return `${"../".repeat(up)}${fileName}`;
}

export function absoluteAppUrl(fileName: string, origin: string, pathname: string): string {
  return new URL(fileName, `${origin}${appBasePath(pathname)}`).href;
}
