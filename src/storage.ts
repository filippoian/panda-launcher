import Storage from 'expo-sqlite/kv-store';

export const read = (key: string) => Storage.getItemSync(key);
export const write = (key: string, value: string) => Storage.setItemSync(key, value);
