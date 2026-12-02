// components/location-field.tsx

import * as Location from "expo-location";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface LocationFieldProps {
    /** Called with the detected city name when the fetch succeeds. */
    onCityDetected: (city: string) => void;
}

export function LocationField({ onCityDetected }: LocationFieldProps) {
    const [city, setCity] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchLocation = async () => {
        setLoading(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            setCity("Permission denied");
            setLoading(false);
            return;
        }
        const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
        });
        const results = await Location.reverseGeocodeAsync({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
        });
        const detectedCity = results[0]?.city ?? "Unknown";
        setCity(detectedCity);
        onCityDetected(detectedCity);
        setLoading(false);
    };

    return (
        <View style={styles.wrapper}>
            <Text style={styles.label}>City</Text>
            <Pressable
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={fetchLocation}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    {loading ? "Fetching…" : "Use My Location"}
                </Text>
            </Pressable>
            {city && (
                <Text style={styles.result}>
                    Detected city: <Text style={styles.cityName}>{city}</Text>
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 16,
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#0D1F4E",
        marginBottom: 6,
    },
    button: {
        backgroundColor: "#0D9488",
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 16,
        alignSelf: "flex-start",
    },
    buttonDisabled: {
        backgroundColor: "#CBD5E1",
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700",
    },
    result: {
        marginTop: 8,
        fontSize: 13,
        color: "#64748B",
    },
    cityName: {
        fontWeight: "700",
        color: "#0D1F4E",
    },
});
