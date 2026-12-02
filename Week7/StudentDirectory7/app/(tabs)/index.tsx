import { router } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import StudentItem from "@/components/student-item";
import { Student } from "@/data/students";
import { SafeAreaView } from "react-native-safe-area-context";
import SearchBar from "@/components/search-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import StudentDetail from "@/components/student-detail";
import { useStudents } from "@/context/students-context";
import { useDebounce } from "@/hooks/use-debounce";

export default function HomeScreen() {
    // State 1: the current search query
    const [query, setQuery] = useState<string>("");
    // Week 6: a ref to the search TextInput, so we can focus it from code
    const searchRef = useRef<TextInput>(null);
    // Week 6: focus the search bar 300ms after mount (lets the tab animation finish)
    useEffect(() => {
        const timer = setTimeout(() => {
            searchRef.current?.focus();
        }, 300);
        return () => clearTimeout(timer);
    }, []); // [] — run once on mount only
    // Week 6: debounce the query. The filter only runs 300ms after typing stops
    const debouncedQuery = useDebounce(query, 300);
    // Week 7: read isLoading alongside students from context
    const { students, isLoading } = useStudents();
    // State 2: the currently selected student (null = none selected)
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    // Toggle selection: tap same student to deselect
    const handleSelect = useCallback((student: Student) => {
        setSelectedStudent((prev) => (prev?.id === student.id ? null : student));
    }, []);
    // Derive the selected student from the live list.
    // Becomes null automatically if the student is removed.
    const selected = students.find((s) => s.id === selectedStudent?.id) ?? null;
    // Filter students based on the debounced query
    const filtered = useMemo(() => {
        return students.filter((s) => {
            return (
                s.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
                s.department.toLowerCase().includes(debouncedQuery.toLowerCase())
            );
        });
    }, [students, debouncedQuery]);


    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#0D9488" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.titleBar}>
                <Text style={styles.title}>Student Directory</Text>
                <Pressable style={styles.addButton} onPress={() => router.push("/(tabs)/add-student")}>
                    <Text style={styles.addButtonText}>+ Add</Text>
                </Pressable>
            </View>
            <SearchBar ref={searchRef} value={query} onChangeText={setQuery} />
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <StudentItem
                        student={item}
                        onPress={handleSelect}
                        isSelected={selectedStudent?.id === item.id}
                    />
                )}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text style={styles.emptyText}>No students match "{query}"</Text>
                    </View>
                }
            />
            {selected && <StudentDetail student={selected} />}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F0F4F8",
    },
    titleContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    stepContainer: {
        gap: 8,
        marginBottom: 8,
    },
    reactLogo: {
        height: 178,
        width: 290,
        bottom: 0,
        left: 0,
        position: "absolute",
    },
    titleBar: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#0D1F4E",
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
    addButton: {
        backgroundColor: "#0D9488",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 8,
    },
    addButtonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13,
    },
    count: {
        fontSize: 12,
        color: "#CCFBF1",
    },
    empty: {
        padding: 40,
        alignItems: "center",
    },
    emptyText: {
        fontSize: 14,
        color: "#94A3B8",
    },
});
