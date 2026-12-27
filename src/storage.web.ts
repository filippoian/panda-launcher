export const read = (key: string) => localStorage.getItem(key);
export const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch {}
};
