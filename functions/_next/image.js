export async function onRequestGet({ request, env }) {
  const reqUrl = new URL(request.url);
  const raw = reqUrl.searchParams.get("url") || "";
  let targetPath = raw;

  try {
    targetPath = new URL(decodeURIComponent(raw), reqUrl.origin).pathname;
  } catch {
    targetPath = raw;
  }

  if (targetPath.startsWith("/brand/")) {
    targetPath = "/assets/images/" + targetPath.slice(7);
  } else if (targetPath.startsWith("/webflow-visuals/")) {
    targetPath = "/assets/images/" + targetPath.slice(17);
  } else if (targetPath === "/api/media/file/284ad1101a3daf1e65e0bd84.avif") {
    targetPath = "/assets/images/284ad1101a3daf1e65e0bd84.png";
  } else if (targetPath.startsWith("/api/media/file/")) {
    targetPath = "/assets/images/" + targetPath.slice(16);
  }

  if (!targetPath.startsWith("/assets/")) {
    return new Response("Not found", { status: 404 });
  }

  const assetUrl = new URL(targetPath, reqUrl.origin);
  return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
}
