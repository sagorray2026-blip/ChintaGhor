module.exports = async function handler(req, res) {
  const { id } = req.query;
  const projectId = "chintaghor-e099c";
  const host = req.headers.host || "chintaghor.vercel.app";
  const siteUrl = `https://${host}`;

  let bigTitle = "ChintaGhor | চিন্তাঘর - ভাবনার মুক্তমঞ্চ";
  let subText = "নীরব ভাবনা, জীবনদর্শন, গল্প এবং সমসাময়িক লেখার একটি শান্ত ঠিকানা।";
  let image = "";

  if (id) {
    try {
      const apiHost = "firestore." + "googleapis.com";
      const base = ["https:/", apiHost, "v1", "projects", projectId, "databases", "(default)", "documents", "posts"].join("/");
      const response = await fetch(`${base}/${encodeURIComponent(id)}`);
      if (response.ok) {
        const data = await response.json();
        const fields = data.fields || {};
        const postTitle = fields.title?.stringValue || "";
        const postCaption = (fields.caption?.stringValue || "").replace(/\*\*/g, "");
        const postContent = (fields.content?.stringValue || "").replace(/\*\*/g, "");

        if (postCaption) {
          bigTitle = postCaption;
          subText = postTitle ? `${postTitle} • বিস্তারিত পড়ুন` : postContent.slice(0, 140);
        } else if (postTitle) {
          bigTitle = postTitle;
          subText = postContent.slice(0, 140) + "...";
        }

        if (fields.image?.stringValue && fields.image.stringValue.startsWith("http")) {
          image = fields.image.stringValue;
        }
      }
    } catch (e) {}
  }

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const targetUrl = id ? `${siteUrl}/#post=${encodeURIComponent(id)}` : siteUrl;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(`<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<title>${esc(bigTitle)}</title>
<meta property="og:title" content="${esc(bigTitle)}">
<meta property="og:description" content="${esc(subText)}">
<meta property="og:url" content="${esc(`${siteUrl}/p/${id || ""}`)}">
<meta property="og:type" content="article">
${image ? `<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">` : ""}
<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${esc(bigTitle)}">
<meta name="twitter:description" content="${esc(subText)}">
${image ? `<meta name="twitter:image" content="${esc(image)}">` : ""}
<script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</head>
<body>লোড হচ্ছে...</body>
</html>`);
};
