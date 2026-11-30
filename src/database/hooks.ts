import { useLiveQuery } from "dexie-react-hooks";
import { repo, type Category, type Entry } from "./db";

export function useRows<K extends Category>(category: K): Entry<K>[] {
  return useLiveQuery(() => repo(category).list(), [category], []);
}
export function useRow<K extends Category>(category: K, id: string) {
  return useLiveQuery(() => repo(category).get(id), [category, id]);
}
