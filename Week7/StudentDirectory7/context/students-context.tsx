// context/students-context.tsx — Exercise 2: per-student keys with multiSet/multiGet

import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useReducer, useState } from "react";
import { STUDENTS } from "../data/students";
import { StudentsAction, StudentsState, studentsReducer } from "./students-reducer";

interface StudentsContextValue {
  students: StudentsState;
  dispatch: React.Dispatch<StudentsAction>;
  isLoading: boolean;
}

const StudentsContext = createContext<StudentsContextValue | null>(null);

// Exercise 2: each student is stored under its own key '@student_<id>'
// rather than the whole list under one key.
const KEY_PREFIX = "@student_";
const INDEX_KEY = "@student_index"; // stores the ordered list of ids

export function StudentsProvider({ children }: { children: React.ReactNode }) {
  const [students, dispatch] = useReducer(studentsReducer, STUDENTS);
  const [isLoading, setIsLoading] = useState(true);

  // ── LOAD: read per-student keys from disk on mount ────
  useEffect(() => {
    (async () => {
      try {
        // Exercise 3: record last-opened timestamp
        await AsyncStorage.setItem("@last_opened", new Date().toISOString());

        // Exercise 2: read the index (ordered array of ids) first
        const indexRaw = await AsyncStorage.getItem(INDEX_KEY);
        if (indexRaw) {
          const ids: string[] = JSON.parse(indexRaw);
          const keys = ids.map((id) => KEY_PREFIX + id);
          // multiGet returns [[key, value], ...]
          const pairs = await AsyncStorage.multiGet(keys);
          const loaded: StudentsState = pairs
            .map(([, val]) => (val ? JSON.parse(val) : null))
            .filter(Boolean);
          if (loaded.length > 0) {
            dispatch({ type: "LOAD", payload: loaded });
          }
        }
      } catch (err) {
        console.error("AsyncStorage load error:", err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // ── SAVE: write each student under its own key on every change ───
  useEffect(() => {
    if (isLoading) return;
    (async () => {
      try {
        // Exercise 2: build [[key, value], ...] pairs for multiSet
        const pairs: [string, string][] = students.map((s) => [
          KEY_PREFIX + s.id,
          JSON.stringify(s),
        ]);

        // Also persist the ordered id index so load knows the order
        const indexPair: [string, string] = [
          INDEX_KEY,
          JSON.stringify(students.map((s) => s.id)),
        ];

        await AsyncStorage.multiSet([...pairs, indexPair]);

        // Remove keys for any students no longer in the list
        // (handles removals — otherwise stale keys would accumulate)
        const allKeys = await AsyncStorage.getAllKeys();
        const activeKeys = new Set(pairs.map(([k]) => k));
        const staleKeys = allKeys.filter(
          (k) => k.startsWith(KEY_PREFIX) && !activeKeys.has(k)
        );
        if (staleKeys.length > 0) {
          await AsyncStorage.multiRemove(staleKeys);
        }
      } catch (err) {
        console.error("AsyncStorage save error:", err);
      }
    })();
  }, [students, isLoading]);

  return (
    <StudentsContext.Provider value={{ students, dispatch, isLoading }}>
      {children}
    </StudentsContext.Provider>
  );
}

export function useStudents(): StudentsContextValue {
  const ctx = useContext(StudentsContext);
  if (!ctx) throw new Error("useStudents must be inside StudentsProvider");
  return ctx;
}
