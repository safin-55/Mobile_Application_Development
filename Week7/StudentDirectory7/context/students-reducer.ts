// context/students-reducer.ts — add LOAD action
//
// ─────────────────────────────────────────────────────────
// Exercise 4 — Output Tracing Answers
// ─────────────────────────────────────────────────────────
//
// Scenario:
//   App starts. StudentsProvider mounts.
//   students = STUDENTS (default 10 students), isLoading = true
//
// --- Load effect fires ---
// AsyncStorage.getItem('@student_index') returns a saved index,
// then multiGet returns: '[{"id":"99","name":"Test User",...}]'
//
// Q1: What action is dispatched, and with what payload?
//     → dispatch({ type: "LOAD", payload: [{ id: "99", name: "Test User", ... }] })
//       The raw JSON string is JSON.parse()'d into a Student[] array first,
//       then passed as the payload.
//
// Q2: What does students look like after the dispatch?
//     → [ { id: "99", name: "Test User", ... } ]
//       The entire default STUDENTS array is replaced with the single
//       saved student. The LOAD case returns action.payload directly.
//
// Q3: Does the save effect fire at this point? Why or why not?
//     → No. The save effect has the guard: if (isLoading) return.
//       At the moment LOAD is dispatched, isLoading is still true
//       (setIsLoading(false) runs in the finally block, after the dispatch).
//       So the save effect runs but exits immediately, preventing the
//       default list from overwriting the loaded data.
//
// Q4: The user then adds a new student via the form.
//     What action is dispatched? Does the save effect fire? Why?
//     → dispatch({ type: "ADD_STUDENT", payload: <new Student> })
//       Yes, the save effect fires. By this point isLoading is false,
//       so the guard passes. students has changed (new student prepended),
//       which satisfies the [students, isLoading] dependency array,
//       triggering the effect. multiSet writes every student under its
//       own '@student_<id>' key plus the updated '@student_index'.
//
// ─────────────────────────────────────────────────────────

import { Student } from "../data/students";
import { STUDENTS } from "../data/students";

export type StudentsState = Student[];

export type StudentsAction =
  | { type: "ADD_STUDENT";    payload: Student }
  | { type: "REMOVE_STUDENT"; payload: string }
  | { type: "RESET" }
  | { type: "LOAD";           payload: Student[] };  // <- new

export function studentsReducer(
  state: StudentsState,
  action: StudentsAction
): StudentsState {
  switch (action.type) {
    case "ADD_STUDENT":
      return [action.payload, ...state];
    case "REMOVE_STUDENT":
      return state.filter((s) => s.id !== action.payload);
    case "RESET":
      return STUDENTS;
    case "LOAD":
      // Replace the entire list with the saved array from storage.
      // payload is Student[] — already parsed from JSON.
      return action.payload;
    default:
      return state;
  }
}
