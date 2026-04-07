/* Applies placeholders to the given string. */
export function placeholder(str: string, placeholders: Record<string, string>): string {
  const templates = Object.keys(placeholders);

  for (const template in templates) {
    str = str.replace(`%${template}%`, placeholders[template] ?? "");
  }

  return str;
}
