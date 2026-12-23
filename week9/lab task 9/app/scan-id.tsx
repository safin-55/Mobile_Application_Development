import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { showAlert } from "@/services/alert";

const ID_PATTERN = /^\d{2}-\d{5}-\d$/;

export default function ScanIdScreen() {
    const [permission, requestPermission] = useCameraPermissions();
    const [hasCameraAccess, setHasCameraAccess] = useState(false);
    const scannedRef = useRef(false);

    const ensurePermission = async () => {
        if (permission?.granted) {
            setHasCameraAccess(true);
            return;
        }
        const result = await requestPermission();
        if (result.granted) {
            setHasCameraAccess(true);
        } else {
            showAlert("Camera permission needed", "Allow camera access to scan a student ID.");
            router.back();
        }
    };

    if (!permission?.granted && !hasCameraAccess) {
        return (
            <View style={styles.center}>
                <Text style={styles.hint}>Camera access is needed to scan a QR code.</Text>
                <Pressable style={styles.button} onPress={ensurePermission}>
                    <Text style={styles.buttonText}>Allow Camera</Text>
                </Pressable>
                <Pressable style={styles.cancel} onPress={() => router.back()}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
            </View>
        );
    }

    const handleBarcodeScan = ({ data }: { data: string }) => {
        if (scannedRef.current) return;
        if (!ID_PATTERN.test(data)) return;
        scannedRef.current = true;
        router.back();
        router.setParams({ scannedId: data });
    };

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={handleBarcodeScan}
            />
            <View style={styles.overlay}>
                <Text style={styles.overlayText}>Point at a QR code</Text>
                <Text style={styles.overlayHint}>Format: NN-NNNNN-N (e.g. 22-12345-1)</Text>
            </View>
            <Pressable style={styles.cancelBtn} onPress={() => router.back()}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#000" },
    camera: { flex: 1 },
    center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "#fff" },
    hint: { fontSize: 15, color: "#0D1F4E", textAlign: "center", marginBottom: 20 },
    button: { backgroundColor: "#0D9488", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, marginBottom: 12 },
    buttonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    cancel: { paddingVertical: 10 },
    cancelText: { color: "#64748B", fontSize: 14 },
    overlay: { position: "absolute", bottom: 100, left: 0, right: 0, alignItems: "center" },
    overlayText: { color: "#fff", fontSize: 16, fontWeight: "700", marginBottom: 6 },
    overlayHint: { color: "#CBD5E1", fontSize: 13 },
    cancelBtn: { position: "absolute", bottom: 40, alignSelf: "center", backgroundColor: "#1E293B", paddingHorizontal: 28, paddingVertical: 12, borderRadius: 10 },
    cancelBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },
});
