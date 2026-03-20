import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    StyleSheet,
    ActivityIndicator,
    Alert
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";
import instance from "../Helper/APIHelper";

const UsersScreen = ({ navigation }) => {

    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        specialization: "",
        experience: "",
        amount: "",
        status: "active"
    });

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const res = await instance.get("https://token-saas-user-service-dev-api.ratnamstaging.in/api/users/doctors");
            if (res.data.success) {
                setDoctors(res.data.data);
            }
        } catch (err) {
            console.log(err.response?.data || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const openEdit = (doctor) => {
        setEditingDoctor(doctor);
        setForm({
            firstName: doctor.firstName,
            lastName: doctor.lastName,
            email: doctor.email,
            phone: doctor.phone,
            specialization: doctor.specialization,
            experience: String(doctor.experience),
            amount: doctor.amount,
            status: doctor.status
        });
        setModalVisible(true);
    };

    const updateDoctor = async () => {
        try {
            setSaving(true);

            await instance.put(`https://token-saas-user-service-dev-api.ratnamstaging.in/api/users/${editingDoctor._id}`, {
                ...form,
                role: "doctor"
            });

            Alert.alert("Success", "Doctor updated successfully");
            setModalVisible(false);
            fetchDoctors();
        } catch (err) {
            console.log(err.response?.data || err.message);
            Alert.alert("Error", "Update failed");
        } finally {
            setSaving(false);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.row}>
            <View style={{ flex: 1 }}>

                <TouchableOpacity onPress={() => navigation.navigate("DoctorDetails", { doctorId: item._id })}>
                    <Text style={styles.name}>Name:  {item.firstName} {item.lastName}</Text>
                    <Text style={styles.sub}>Spe:  {item.specialization}</Text>
                    <Text style={styles.sub}>Phone:  {item.phone}</Text>
                    <Text style={styles.sub}>DC ID:  {item.doctorCode || "N/A"}</Text>
                </TouchableOpacity>
            </View>

            <View>
                <Text style={[
                    styles.status,
                    { backgroundColor: item.status === "active" ? "#E3FCEF" : "#FFE5E5" }
                ]}>
                    {item.status}
                </Text>
            </View>
            <View style={styles.rightBox}>


                <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(item)}>
                    <AntDesign name="edit" size={18} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity>
                    <Text style={{ color: "red", marginTop: 10 }}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

    return (
        <View style={styles.container}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
                <Text style={styles.header}>Doctors</Text>
                <TouchableOpacity onPress={() => navigation.navigate("AddDoctor")}>
                    <Text style={styles.header}>+ Add Doctor</Text>
                </TouchableOpacity>
            </View>
            <FlatList
                showsVerticalScrollIndicator={false}
                data={doctors}
                keyExtractor={(item) => item._id}
                renderItem={renderItem}
            />

            {/* EDIT MODAL */}
            <Modal visible={modalVisible} transparent animationType="slide">
                <View style={styles.modalBg}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>Edit Doctor</Text>

                        {["firstName", "lastName", "email", "phone", "specialization", "experience", "amount"].map((field) => (
                            <TextInput
                                key={field}
                                style={styles.input}
                                placeholder={field}
                                value={form[field]}
                                onChangeText={(t) => setForm({ ...form, [field]: t })}
                            />
                        ))}

                        <TouchableOpacity style={styles.saveBtn} onPress={updateDoctor}>
                            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Update</Text>}
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => setModalVisible(false)}>
                            <Text style={{ textAlign: "center", marginTop: 10 }}>Cancel</Text>
                        </TouchableOpacity>

                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default UsersScreen;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f4f6f8",
        padding: 12
    },
    header: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10
    },
    row: {
        backgroundColor: "#fff",
        flexDirection: "row",
        padding: 14,
        borderRadius: 10,
        marginBottom: 10,
        elevation: 2
    },
    name: {
        fontSize: 16,
        fontWeight: "bold"
    },
    sub: {
        color: "#555",
        marginTop: 2
    },
    rightBox: {
        justifyContent: "space-between",
        alignItems: "flex-end"
    },
    status: {
        paddingHorizontal: 20,
        paddingVertical: 4,
        borderRadius: 2,
        fontSize: 12
    },
    editBtn: {
        backgroundColor: "#1976D2",
        padding: 8,
        borderRadius: 6,
        marginTop: 10
    },
    modalBg: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        padding: 20
    },
    modalBox: {
        backgroundColor: "#fff",
        borderRadius: 10,
        padding: 20
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 10,
        marginTop: 8
    },
    saveBtn: {
        backgroundColor: "#1976D2",
        padding: 12,
        borderRadius: 8,
        marginTop: 15,
        alignItems: "center"
    },
    saveText: {
        color: "#fff",
        fontWeight: "bold"
    }
});
