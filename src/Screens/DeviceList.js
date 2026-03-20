import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
    StyleSheet,
    TouchableOpacity,
    RefreshControl
} from "react-native";
import Feather from "react-native-vector-icons/Feather";
import instance from "../Helper/APIHelper";
import Entypo from "react-native-vector-icons/Entypo";
import Colorcodes from "../Helper/ColorCodes";

const DeviceListScreen = ({ navigation }) => {

    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchDevices = async () => {
        try {
            setLoading(true);
            const res = await instance.get("https://token-saas-main-dev-api.ratnamstaging.in/api/devices?page=1&limit=100");

            console.log("Device API =>", res.data);

            if (res.data.success) {
                setDevices(res.data.data);
            }
        } catch (error) {
            console.log("Device API Error =>", error.response?.data || error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDevices();
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchDevices();
        setRefreshing(false);
    };

    const renderDevice = ({ item }) => {
        const isOnline = item.kioskStatus === "online";

        return (
            <View style={styles.card}>
                <View style={styles.topRow}>
                    <Text style={styles.deviceName}>Name:  {item.name}</Text>
                    <View
                        style={[
                            styles.statusBadge,
                            { backgroundColor: isOnline ? "#e8f5e9" : "#fdecea" }
                        ]}
                    >
                        <Text
                            style={{
                                color: isOnline ? "#2e7d32" : "#c62828",
                                fontSize: 12
                            }}
                        >
                            {item.kioskStatus}
                        </Text>
                    </View>
                </View>

                <Text style={styles.deviceId}> ID:{item.deviceId}</Text>

                <Text style={styles.row}>
                    Owner:{" "}
                    <Text style={styles.value}>
                        {item.ownerType === "doctor" ? "Doctor" : "Organization"}
                    </Text>
                </Text>

                <Text style={styles.row}>
                    Location: <Text style={styles.value}>{item.location || "N/A"}</Text>
                </Text>

                <Text style={styles.row}>
                    Assigned:{" "}
                    <Text style={styles.value}>
                        {item.isSuperAdmin ? "Organization" : "Unassigned"}
                    </Text>
                </Text>

                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.iconBtn}>
                        <Feather name="edit" size={18} color="#1e88e5" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconBtn}>
                        <Feather name="user-plus" size={18} color="#43a047" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconBtn}>
                        <Feather name="trash-2" size={18} color="#e53935" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={{ flexDirection: "row", alignItems: "center", padding: 2 ,marginHorizontal:10}}>
                <Entypo name="arrow-long-left" size={22} color={Colorcodes.Black} onPress={() => navigation.goBack()} />

                <Text style={styles.title}>Device List</Text>
            </View>
            {loading ? (
                <ActivityIndicator size="large" style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={devices}
                    keyExtractor={(item) => item._id}
                    renderItem={renderDevice}
                    contentContainerStyle={{ padding: 15 }}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    ListEmptyComponent={
                        <Text style={{ textAlign: "center", marginTop: 50 }}>
                            No Devices Found
                        </Text>
                    }
                />
            )}
        </View>
    );
};

export default DeviceListScreen;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f4f6fa"
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        marginLeft: 15,},
    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        elevation: 4
    },
    topRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    deviceName: {
        fontSize: 18,
        fontWeight: "bold"
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20
    },
    deviceId: {
        marginTop: 6,
        color: "#1e88e5"
    },
    row: {
        marginTop: 6,
        color: "#444"
    },
    value: {
        fontWeight: "600"
    },
    actionRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 15
    },
    iconBtn: {
        marginLeft: 20
    }
});
