import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { useStudents } from "../context/students-context";
import { Student } from "../data/students";
import { showAlert } from "../services/alert";
import { api } from "../services/api";
import FormField from "./form-field";
import LocationField from "./location-field";
import PhotoCapture from "./photo-capture";

interface FormData {
    name: string;
    studentId: string;
    department: string;
    bio: string;
    skillsText: string;
}

interface FormErrors {
    name?: string;
    studentId?: string;
    department?: string;
    bio?: string;
}

function validateForm(data: FormData): FormErrors {
    const newErrors: FormErrors = {};

    if (data.name.trim().length === 0) {
        newErrors.name = "Name is required.";
    } else if (data.name.trim().length < 3) {
        newErrors.name = "Name must be at least 3 characters.";
    }

    const idPattern = /^\d{2}-\d{5}-\d$/;
    if (data.studentId.trim().length === 0) {
        newErrors.studentId = "Student ID is required.";
    } else if (!idPattern.test(data.studentId.trim())) {
        newErrors.studentId = "Format must be NN-NNNNN-N (e.g. 22-12345-1).";
    }

    if (data.department.trim().length === 0) {
        newErrors.department = "Department is required.";
    }

    if (data.bio.trim().length === 0) {
        newErrors.bio = "Bio is required.";
    } else if (data.bio.trim().length < 10) {
        newErrors.bio = "Bio must be at least 10 characters.";
    }

    return newErrors;
}

export default function AddStudentForm() {
    const { dispatch } = useStudents();
    const { scannedId } = useLocalSearchParams<{ scannedId?: string }>();

    const [formData, setFormData] = useState<FormData>({
        name: "",
        studentId: "",
        department: "",
        bio: "",
        skillsText: "",
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [submitTrigger, setSubmitTrigger] = useState(false);
    const [photo, setPhoto] = useState<string | null>(null);
    const [location, setLocation] = useState({ label: "", latitude: 0, longitude: 0 });

    const updateField = (field: keyof FormData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    useEffect(() => {
        if (scannedId) {
            updateField("studentId", String(scannedId));
        }
    }, [scannedId]);    const markTouched = (field: keyof FormData) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const getFieldError = (field: keyof FormErrors) => {
        return touched[field] || submitAttempted ? errors[field] : undefined;
    };

    useEffect(() => {
        setErrors(validateForm(formData));
    }, [formData]);

    const isFormValid = Object.keys(errors).length === 0 && formData.name.length > 0 && formData.studentId.length > 0;

    const handleSubmitPress = () => {
        setTouched((prev) => ({
            ...prev,
            name: true,
            studentId: true,
            department: true,
            bio: true,
        }));
        setSubmitAttempted(true);

        if (isFormValid) {
            setIsSubmitting(true);
            setSubmitTrigger(true);
        }
    };

    useEffect(() => {
        if (!submitTrigger) return;

        let cancelled = false;

        api.post<Student>("/students", {
            name: formData.name.trim(),
            studentId: formData.studentId.trim(),
            department: formData.department.trim(),
            bio: formData.bio.trim(),
            skills: formData.skillsText
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s.length > 0),
            avatarUrl: photo ?? undefined,
            location: location.label || undefined,
            latitude: location.latitude || undefined,
            longitude: location.longitude || undefined,
        })
            .then(({ data }) => {
                if (cancelled) return;
                dispatch({ type: "ADD_STUDENT", payload: data });
                router.back();
            })
            .catch(() => {
                if (!cancelled) showAlert("Error", "Could not save student. Is the server running?");
            })
            .finally(() => {
                if (cancelled) return;
                setIsSubmitting(false);
                setSubmitTrigger(false);
            });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [submitTrigger]);

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.heading}>Join the Directory</Text>
            <Text style={styles.subheading}>Fill in your details below to add yourself to StudentDirectory.</Text>

            <PhotoCapture value={photo} onChange={setPhoto} />

            <FormField
                label="Full Name"
                value={formData.name}
                onChangeText={(text) => updateField("name", text)}
                onBlur={() => markTouched("name")}
                placeholder="e.g. Ashraful Haque"
                error={getFieldError("name")}
            />

            <FormField
                label="Student ID"
                value={formData.studentId}
                onChangeText={(text) => updateField("studentId", text)}
                onBlur={() => markTouched("studentId")}
                placeholder="e.g. 22-12345-1"
                autoCapitalize="none"
                error={getFieldError("studentId")}
            />

            <Pressable style={styles.scanButton} onPress={() => router.push("/scan-id" as any)}>
                <Text style={styles.scanButtonText}>Scan ID</Text>
            </Pressable>

            <FormField
                label="Department"
                value={formData.department}
                onChangeText={(text) => updateField("department", text)}
                onBlur={() => markTouched("department")}
                placeholder="e.g. Computer Science"
                error={getFieldError("department")}
            />

            <FormField
                label="Bio"
                value={formData.bio}
                onChangeText={(text) => updateField("bio", text)}
                onBlur={() => markTouched("bio")}
                placeholder="A short sentence about yourself..."
                multiline
                error={getFieldError("bio")}
            />

            <FormField
                label="Skills (comma-separated)"
                value={formData.skillsText}
                onChangeText={(text) => updateField("skillsText", text)}
                onBlur={() => markTouched("skillsText")}
                placeholder="e.g. React Native, TypeScript, Figma"
                autoCapitalize="none"
            />

            <LocationField value={location.label} onChange={setLocation} />

            <Pressable
                style={[styles.button, !isFormValid && styles.buttonDisabled]}
                onPress={handleSubmitPress}
                disabled={!isFormValid || isSubmitting}
            >
                {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Join Directory</Text>}
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#FFFFFF", padding: 20 },
    heading: { fontSize: 20, fontWeight: "800", color: "#0D1F4E", marginBottom: 4 },
    subheading: { fontSize: 13, color: "#64748B", marginBottom: 24, lineHeight: 19 },
    button: {
        backgroundColor: "#0D9488",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 8,
        marginBottom: 32,
    },
    buttonDisabled: {
        backgroundColor: "#CBD5E1",
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },
    scanButton: {
        backgroundColor: "#EFF6FF",
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 14,
        alignSelf: "flex-start",
        marginTop: -12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#BFDBFE",
    },
    scanButtonText: {
        color: "#1D4ED8",
        fontSize: 13,
        fontWeight: "600",
    },
});
