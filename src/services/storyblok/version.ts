/** Draft in dev, published in prod — overridable via CONTENT_VERSION env. */
export function contentVersion(): "draft" | "published" {
  const configured = import.meta.env.CONTENT_VERSION as
    | "draft"
    | "published"
    | undefined;
  if (configured) {
    return configured;
  }
  return import.meta.env.PROD ? "published" : "draft";
}
