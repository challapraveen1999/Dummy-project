import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert
} from "react-native";
import instance from "../Helper/APIHelper";

const Profile = ({ route }) => {
  const user = route?.params?.user;

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>No user data found</Text>
      </View>
    );
  }
    const [firstName, setFirstName] = useState(user?.firstName || "");
    const [lastName, setLastName] = useState(user?.lastName || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [email, setEmail] = useState(user?.email || "");
    const [loading, setLoading] = useState(false);

    const updateProfile = async () => {
        if (!firstName || !phone || !email) {
            Alert.alert("Validation", "All fields are required");
            return;
        }

        try {
            setLoading(true);

            const payload = {
                firstName,
                lastName,
                phone,
                email
            };

            console.log("Update Profile Payload =>", payload);

            const res = await instance.put("https://token-saas-user-service-dev-api.ratnamstaging.in/api/users/me", payload);

            console.log("Update Profile Response =>", res.data);

            if (res.data.success) {
                Alert.alert("Success", "Profile updated successfully");
            } else {
                Alert.alert("Error", res.data.message || "Update failed");
            }
        } catch (e) {
            console.log("Profile Update Error =>", e.response?.data || e);
            Alert.alert("Error", "Something went wrong");
        }

        setLoading(false);
    };

    
    return (
        <View style={styles.container}>
            <Text style={styles.title}>My Profile</Text>

            <TextInput
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
                style={styles.input}
            />

            <TextInput
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
                style={styles.input}
            />

            <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone"
                keyboardType="phone-pad"
                style={styles.input}
            />

            <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                keyboardType="email-address"
                style={styles.input}
            />

            <TouchableOpacity
                style={styles.btn}
                onPress={updateProfile}
                disabled={loading}
            >
                <Text style={{ color: "#fff" }}>
                    {loading ? "Updating..." : "Update Profile"}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default Profile;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#fff"
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        marginBottom: 20
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 12,
        marginBottom: 12
    },
    btn: {
        backgroundColor: "#000",
        padding: 14,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10
    }
});
