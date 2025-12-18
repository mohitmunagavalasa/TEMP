export function emailToNameConverter(email: string): string {
  const extractedNameArray = email?.split('@')[0].split('.') || [];
  const capitalizedNameArray = extractedNameArray.map((word: string) => word.charAt(0).toUpperCase() + word.slice(1));
  return capitalizedNameArray.join(' ');
}
