// Minimal allow-list sanitiser for rich-text product descriptions.
// TipTap output is trusted-ish (admin only) but rendering arbitrary HTML with
// `dangerouslySetInnerHTML` is still an XSS risk if that assumption ever breaks.

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "a",
  "span",
  "div",
  "code",
  "pre",
  "hr",
  "img",
]);

const ALLOWED_ATTRIBUTES = new Set([
  "href",
  "target",
  "rel",
  "src",
  "alt",
  "title",
  "class",
  "width",
  "height",
]);

const SAFE_PROTOCOLS = /^(https?:|mailto:|tel:)/i;

const isSafeUrl = (value: string) => {
  // Browsers ignore whitespace/control characters when resolving protocols,
  // so strip them before checking (`java\tscript:` is treated as javascript:).
  const normalised = value
    .split("")
    .filter((char) => char.charCodeAt(0) > 0x20)
    .join("")
    .toLowerCase();

  if (!normalised) return false;
  // Relative URLs and in-page anchors are safe.
  if (/^[/#?]/.test(normalised) || !normalised.includes(":")) return true;

  return SAFE_PROTOCOLS.test(normalised);
};

function cleanAttributes(element: Element) {
  for (const attribute of Array.from(element.attributes)) {
    const name = attribute.name.toLowerCase();
    const isUrlAttribute = name === "href" || name === "src";

    if (
      !ALLOWED_ATTRIBUTES.has(name) ||
      (isUrlAttribute && !isSafeUrl(attribute.value))
    ) {
      element.removeAttribute(attribute.name);
    }
  }
}

function cleanElement(element: Element) {
  if (!ALLOWED_TAGS.has(element.tagName.toLowerCase())) {
    // Unwrap unsupported tags (e.g. <font>) so their contents survive, then
    // re-check the moved children — otherwise nested unsafe tags slip through.
    const movedChildren = Array.from(element.childNodes);
    element.replaceWith(...movedChildren);

    for (const child of movedChildren) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        cleanElement(child as Element);
      }
    }
    return;
  }

  cleanAttributes(element);

  for (const child of Array.from(element.children)) {
    cleanElement(child);
  }
}

export function sanitizeHtml(html: string): string {
  if (!html) return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return "";
  }

  const doc = new DOMParser().parseFromString(
    `<div id="root">${html}</div>`,
    "text/html",
  );
  const root = doc.getElementById("root");
  if (!root) return "";

  for (const child of Array.from(root.children)) {
    cleanElement(child);
  }

  return root.innerHTML;
}
