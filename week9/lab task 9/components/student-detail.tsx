import { useEffect, useState } from "react";
import { Alert, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useStudents } from "../context/students-context";
import { Student } from "../data/students";
import { showAlert } from "../services/alert";
import { api } from "../services/api";

interface StudentDetailProps {
    student: Student;
}

export default function StudentDetail({ student }: StudentDetailProps) {
    const { dispatch } = useStudents();
    const [current, setCurrent] = useState<Student>(student);
    const [isEditing, setIsEditing] = useState(false);
    const [bioInput, setBioInput] = useState(student.bio);

    useEffect(() => {
        api.get<Student>(`/students/${student.id}`)
            .then(({ data }) => {
                setCurrent(data);
                setBioInput(data.bio);
            })
            .catch(() => {
                showAlert("Error", "Could not fetch student details. Is the server running?");
            });
    }, [student.id]);

    const saveBio = async () => {
        try {
            const { data } = await api.patch<Student>(`/students/${student.id}`, { bio: bioInput.trim() });
            setCurrent(data);
            dispatch({ type: "UPDATE_STUDENT", payload: data });
            setIsEditing(false);
        } catch {
            showAlert("Error", "Could not update student. Is the server running?");
        }
    };

    const removeStudent = async () => {
        try {
            await api.delete(`/students/${student.id}`);
            dispatch({ type: "REMOVE_STUDENT", payload: student.id });
        } catch {
            showAlert("Error", "Could not remove student. Is the server running?");
        }
    };

    const handleRemove = () => {
        const message = `Remove ${current.name} from the directory?`;

        if (Platform.OS === "web") {
            if (window.confirm(message)) {
                removeStudent();
            }
            return;
        }

        Alert.alert("Remove Student", message, [
            { text: "Cancel", style: "cancel" },
            { text: "Remove", style: "destructive", onPress: removeStudent },
        ]);
    };

    return (
        <View style={styles.card}>
            <Text style={styles.name}>{current.name}</Text>
            <Text style={styles.department}>{current.department}</Text>
            {current.location ? <Text style={styles.location}>📍 {current.location}</Text> : null}
            {current.latitude && current.longitude ? (
                <Pressable onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${current.latitude},${current.longitude}`)}>
                    <Text style={styles.mapsLink}>Open in Maps</Text>
                </Pressable>
            ) : null}
            <Text style={styles.idBadge}>ID: {current.studentId}</Text>
            {current.location ? <Text style={styles.location}>📍 {current.location}</Text> : null}

            <View style={styles.divider} />

            <Text style={styles.sectionLabel}>About</Text>
            {isEditing ? (
                <View>
                    <TextInput
                        style={styles.bioInput}
                        value={bioInput}
                        onChangeText={setBioInput}
                        multiline
                        autoFocus
                    />
                    <View style={styles.editActions}>
                        <Pressable style={styles.saveButton} onPress={saveBio}>
                            <Text style={styles.saveText}>Save</Text>
                        </Pressable>
                        <Pressable style={styles.cancelButton} onPress={() => { setIsEditing(false); setBioInput(current.bio); }}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </Pressable>
                    </View>
                </View>
            ) : (
                <View>
                    <Text style={styles.bio}>{current.bio}</Text>
                    <Pressable onPress={() => setIsEditing(true)}>
                        <Text style={styles.editBioLink}>Edit Bio</Text>
                    </Pressable>
                </View>
            )}

            <Text style={styles.sectionLabel}>Skills</Text>
            <View style={styles.skillsRow}>
                {current.skills.map((skill, index) => (
                    <View key={index} style={styles.skillBadge}>
                        <Text style={styles.skillText}>{skill}</Text>
                    </View>
                ))}
            </View>

            <Pressable style={styles.removeButton} onPress={handleRemove}>
                <Text style={styles.removeText}>Remove from Directory</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        margin: 12,
        padding: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
    },
    name: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0D1F4E",
        marginBottom: 2,
    },
    department: {
        fontSize: 13,
        color: "#0D9488",
        marginBottom: 6,
    },
    idBadge: {
        fontSize: 11,
        color: "#0D9488",
        backgroundColor: "#E1F5EE",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
        overflow: "hidden",
        marginBottom: 6,
    },
    cityBadge: {
        fontSize: 11,
        color: "#64748B",
        marginBottom: 14,
    },
    divider: {
        height: 1,
        backgroundColor: "#F1F5F9",
        marginBottom: 14,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: "700",
        color: "#94A3B8",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 6,
    },
    bio: {
        fontSize: 13,
        color: "#64748B",
        lineHeight: 20,
        marginBottom: 6,
    },
    editBioLink: {
        fontSize: 12,
        color: "#0D9488",
        fontWeight: "600",
        marginBottom: 14,
    },
    bioInput: {
        fontSize: 13,
        color: "#0D1F4E",
        lineHeight: 20,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 8,
        padding: 10,
        marginBottom: 8,
        minHeight: 80,
    },
    editActions: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 14,
    },
    saveButton: {
        backgroundColor: "#0D9488",
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 8,
    },
    saveText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13,
    },
    cancelButton: {
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#CBD5E1",
    },
    cancelText: {
        color: "#64748B",
        fontWeight: "600",
        fontSize: 13,
    },
    skillsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    skillBadge: {
        backgroundColor: "#EFF6FF",
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: "#BFDBFE",
    },
    skillText: {
        fontSize: 12,
        color: "#1D4ED8",
        fontWeight: "500",
    },
    removeButton: {
        marginTop: 16,
        paddingVertical: 10,
        alignItems: "center",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#EF4444",
    },
    removeText: {
        color: "#EF4444",
        fontSize: 13,
        fontWeight: "600",
    },
    location: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 4,
        marginBottom: 6,
    },
    mapsLink: {
        fontSize: 12,
        color: "#0D9488",
        fontWeight: "600",
        marginBottom: 14,
    },
});
