import AsyncStorage from '@react-native-async-storage/async-storage';

/** Adapter AsyncStorage para Zustand persist */
export const asyncStorage = {
  getItem: (name: string) => AsyncStorage.getItem(name),
  setItem: (name: string, value: string) => AsyncStorage.setItem(name, value),
  removeItem: (name: string) => AsyncStorage.removeItem(name),
};
