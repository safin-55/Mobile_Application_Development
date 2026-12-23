import { Student, STUDENTS } from "../data/students";

export type StudentsState = Student[];

export type StudentsAction =
    | { type: "ADD_STUDENT";    payload: Student }
    | { type: "REMOVE_STUDENT"; payload: string }
    | { type: "RESET" }
    | { type: "LOAD";           payload: Student[] }
    | { type: "UPDATE_STUDENT"; payload: Student };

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
            return action.payload;
        case "UPDATE_STUDENT":
            return state.map((s) => (s.id === action.payload.id ? action.payload : s));
        default:
            return state;
    }
}
