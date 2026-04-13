function sanitizeLabel(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export function getProductPlaceholderUrl(label: string) {
  return `https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=${encodeURIComponent(
    sanitizeLabel(label),
  )}`;
}
