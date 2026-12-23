// app/(tabs)/statistics.tsx
// Exercise 1: Clear Storage button with Alert confirmation
// Exercise 3: Last Opened timestamp

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatBar from "@/components/stat-bar";
import { useStudents } from "@/context/students-context";

const BAR_COLOURS = ["#0D9488", "#185FA5", "#7C3AED", "#F59E0B", "#EF4444", "#059669"];

export default function Statistics() {
    const { students, dispatch } = useStudents();

    // Exercise 3: last-opened timestamp local state
    const [lastOpened, setLastOpened] = useState<string | null>(null);

    // Exercise 3: read '@last_opened' from AsyncStorage on mount
    useEffect(() => {
        AsyncStorage.getItem("@last_opened")
            .then((val) => setLastOpened(val))
            .catch((err) => console.error("last_opened read error:", err));
    }, []);

    // Derived value 1: department breakdown
    const deptStats = useMemo(() => {
        const counts: Record<string, number> = {};
        students.forEach((s) => {
            counts[s.department] = (counts[s.department] ?? 0) + 1;
        });
        return Object.entries(counts)
            .map(([dept, count]) => ({ dept, count }))
            .sort((a, b) => b.count - a.count);
    }, [students]);

    // Derived value 2: top skills ranking
    const topSkills = useMemo(() => {
        const counts: Record<string, number> = {};
        students.forEach((s) => {
            s.skills.forEach((skill) => {
                counts[skill] = (counts[skill] ?? 0) + 1;
            });
        });
        return Object.entries(counts)
            .map(([skill, count]) => ({ skill, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
    }, [students]);

    // Exercise 1: clear all AsyncStorage keys then reset state to default list
    const handleClearStorage = () => {
        Alert.alert(
            "Clear All Data",
            "This will remove all saved students and restore the default list. Are you sure?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Clear",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            // Remove every @student_* key and the index
                            const allKeys = await AsyncStorage.getAllKeys();
                            const studentKeys = allKeys.filter(
                                (k) => k.startsWith("@student_") || k === "@student_index"
                            );
                            if (studentKeys.length > 0) {
                                await AsyncStorage.multiRemove(studentKeys);
                            }
                            // Dispatch RESET after storage is cleared so the
                            // save effect writes the default list, not the old one
                            dispatch({ type: "RESET" });
                        } catch (err) {
                            console.error("Clear storage error:", err);
                        }
                    },
                },
            ]
        );
    };

    // Format the ISO timestamp into a readable string
    const formattedDate = lastOpened
        ? new Date(lastOpened).toLocaleString()
        : "—";

    return (
        <SafeAreaView style={styles.screen}>
            <ScrollView contentContainerStyle={styles.content}>

                {/* Summary card */}
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryNumber}>{students.length}</Text>
                    <Text style={styles.summaryLabel}>Total Students</Text>
                </View>

                {/* Exercise 3: Last Opened */}
                <View style={styles.metaCard}>
                    <Text style={styles.metaLabel}>Last opened</Text>
                    <Text style={styles.metaValue}>{formattedDate}</Text>
                </View>

                <Text style={styles.sectionTitle}>By Department</Text>
                <View style={styles.card}>
                    {deptStats.map(({ dept, count }, i) => (
                        <StatBar
                            key={dept}
                            label={dept}
                            count={count}
                            total={students.length}
                            colour={BAR_COLOURS[i % BAR_COLOURS.length]}
                        />
                    ))}
                </View>

                <Text style={styles.sectionTitle}>Top Skills</Text>
                <View style={styles.card}>
                    {topSkills.map(({ skill, count }, i) => (
                        <View key={skill} style={styles.skillRow}>
                            <Text style={styles.rank}>#{i + 1}</Text>
                            <Text style={styles.skillName}>{skill}</Text>
                            <Text style={styles.skillCount}>
                                {count} student{count !== 1 ? "s" : ""}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Exercise 1: Clear Storage button */}
                <Pressable style={styles.clearButton} onPress={handleClearStorage}>
                    <Text style={styles.clearButtonText}>Clear Storage</Text>
                </Pressable>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: "#F0F4F8" },
    content: { padding: 16, paddingBottom: 40 },
    summaryCard: {
        backgroundColor: "#0D1F4E",
        borderRadius: 14,
        padding: 24,
        alignItems: "center",
        marginBottom: 12,
    },
    summaryNumber: { fontSize: 48, fontWeight: "800", color: "#FFFFFF" },
    summaryLabel: { fontSize: 14, color: "#CCFBF1", marginTop: 4 },
    metaCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 14,
        marginBottom: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    metaLabel: { fontSize: 13, color: "#94A3B8", fontWeight: "600" },
    metaValue: { fontSize: 13, color: "#0D1F4E", fontWeight: "700" },
    sectionTitle: {
        fontSize: 11,
        fontWeight: "700",
        color: "#94A3B8",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 10,
        marginTop: 4,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    skillRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    rank: { fontSize: 14, fontWeight: "700", color: "#0D9488", width: 32 },
    skillName: { flex: 1, fontSize: 14, color: "#334155" },
    skillCount: { fontSize: 12, color: "#94A3B8" },
    clearButton: {
        backgroundColor: "#EF4444",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 4,
    },
    clearButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },
});
