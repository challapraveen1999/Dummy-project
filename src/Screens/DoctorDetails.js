import React from "react";
import { View, Text, ActivityIndicator, FlatList, StyleSheet } from "react-native";
const DoctorDetails = () => {
  
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Doctor Details</Text>
            </View>
    );
};
export default DoctorDetails;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: "#fff",
    },
    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 16,
        textAlign: "center",
    },
    label: {
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 8,
    },
    value: {
        fontWeight: "400",
    },
}); 