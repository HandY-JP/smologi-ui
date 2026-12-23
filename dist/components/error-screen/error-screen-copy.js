const ERROR_SCREEN_COPY = {
  "404": {
    digits: "404",
    code: "404 Not Found",
    title: "\u30DA\u30FC\u30B8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093",
    body: "\u30A2\u30C9\u30EC\u30B9\u304C\u5909\u308F\u3063\u305F\u304B\u3001\u306A\u304F\u306A\u3063\u305F\u753B\u9762\u304B\u3082\u3057\u308C\u307E\u305B\u3093\u3002"
  },
  "403": {
    digits: "403",
    code: "403 Forbidden",
    title: "\u3053\u306E\u753B\u9762\u3092\u898B\u308B\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093",
    body: "\u4F7F\u3046\u306B\u306F\u3001\u4F1A\u793E\u306E\u7BA1\u7406\u8005\u306B\u6A29\u9650\u3092\u4ED8\u3051\u3066\u3082\u3089\u3063\u3066\u304F\u3060\u3055\u3044\u3002"
  },
  error: {
    digits: "500",
    code: "500 Error",
    title: "\u3046\u307E\u304F\u8868\u793A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F",
    body: "\u5C11\u3057\u5F85\u3063\u3066\u304B\u3089\u3001\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002\u7D9A\u304F\u3068\u304D\u306F\u3054\u9023\u7D61\u304F\u3060\u3055\u3044\u3002"
  }
};
function contactBody({ app, screen, name }) {
  return [`\u30A2\u30D7\u30EA: ${app}`, `\u958B\u3053\u3046\u3068\u3057\u305F\u753B\u9762: ${screen}`, ...name ? [`\u540D\u524D: ${name}`] : [], ""].join("\n");
}
function adminContact(emails, context) {
  if (emails.length === 0) return void 0;
  return {
    label: "\u7BA1\u7406\u8005\u306B\u9023\u7D61\u3059\u308B",
    email: emails.join(","),
    subject: `${context.app} \u3092\u4F7F\u3048\u308B\u3088\u3046\u306B\u3057\u3066\u304F\u3060\u3055\u3044`,
    body: contactBody(context)
  };
}
function supportContact(email, kind, context) {
  const to = email?.trim();
  if (!to) return void 0;
  return {
    label: "\u30B9\u30E2\u30ED\u30B8\u306E\u7A93\u53E3\u306B\u9023\u7D61\u3059\u308B",
    email: to,
    subject: kind === "error" ? "\u753B\u9762\u304C\u8868\u793A\u3067\u304D\u307E\u305B\u3093" : "\u958B\u3051\u306A\u3044\u753B\u9762\u304C\u3042\u308A\u307E\u3059",
    body: contactBody(context)
  };
}
function contactHref({ email, subject, body }) {
  const to = email.split(",").map((address) => encodeURIComponent(address.trim()).replace(/%40/g, "@")).join(",");
  const text = body.replace(/\r?\n/g, "\r\n");
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}
export {
  ERROR_SCREEN_COPY,
  adminContact,
  contactHref,
  supportContact
};
//# sourceMappingURL=error-screen-copy.js.map