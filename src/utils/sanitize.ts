export const sanitizeText = (input: string): string => {
  return input.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '').trim();
};
