import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import instance from "../Helper/APIHelper";

const SPECIALIZATIONS = [
  "Cardiologist",
  "Neurologist",
  "Dermatologist",
  "Orthopedic",
  "General Physician"
];

const ROLES = ["doctor", "admin"];
const STATUSES = ["active", "inactive"];

const AddDoctorScreen = ({ navigation }) => {

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    experience: "",
    amount: "",
    role: "doctor",
    status: "active",
    organizationId: "69761c8e450704feeab77f08"   // your org id
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onChange = (key, value) => {
    setForm({ ...form, [key]: value });

    if (value.trim() !== "") {
      setErrors({ ...errors, [key]: "" });
    }
  };

  const validate = () => {
    let e = {};

    if (!form.firstName) e.firstName = "Enter first name";
    if (!form.lastName) e.lastName = "Enter last name";
    if (!form.email) e.email = "Enter email";
    if (!form.password) e.password = "Enter password";
    if (!form.phone) e.phone = "Enter phone";
    if (!form.specialization) e.specialization = "Select specialization";
    if (!form.experience) e.experience = "Enter experience";
    if (!form.amount) e.amount = "Enter amount";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const AddDoctor = async () => {
    if (!validate()) return;

    try {
      setSaving(true);

      const res = await instance.post("https://token-saas-user-service-dev-api.ratnamstaging.in/api/users/register", form);

      if (res.data.success) {
        Alert.alert("Success", "Doctor added successfully");
        navigation.goBack();
      } else {
        Alert.alert("Error", res.data.message);
      }
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Server error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add Doctor</Text>

      {["firstName","lastName","email","password","phone","experience","amount"].map(f => (
        <View key={f}>
          <TextInput
            placeholder={f}
            secureTextEntry={f === "password"}
            style={[styles.input, errors[f] && styles.errorInput]}
            value={form[f]}
            onChangeText={t => onChange(f, t)}
          />
          {errors[f] && <Text style={styles.error}>{errors[f]}</Text>}
        </View>
      ))}

      {/* Specialization */}
      <View style={styles.dropdown}>
        <Picker
          selectedValue={form.specialization}
          onValueChange={(v) => onChange("specialization", v)}
        >
          <Picker.Item label="Select Specialization" value="" />
          {SPECIALIZATIONS.map(s => (
            <Picker.Item key={s} label={s} value={s} />
          ))}
        </Picker>
      </View>
      {errors.specialization && <Text style={styles.error}>{errors.specialization}</Text>}

      {/* Role */}
      <View style={styles.dropdown}>
        <Picker
          selectedValue={form.role}
          onValueChange={(v) => onChange("role", v)}
        >
          {ROLES.map(r => (
            <Picker.Item key={r} label={r} value={r} />
          ))}
        </Picker>
      </View>

      {/* Status */}
      <View style={styles.dropdown}>
        <Picker
          selectedValue={form.status}
          onValueChange={(v) => onChange("status", v)}
        >
          {STATUSES.map(s => (
            <Picker.Item key={s} label={s} value={s} />
          ))}
        </Picker>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={AddDoctor}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Add Doctor</Text>}
      </TouchableOpacity>

    </ScrollView>
  );
};

export default AddDoctorScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    padding: 16
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 20,
    textAlign: "center"
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginTop: 12,
    fontSize: 15
  },

  errorInput: {
    borderColor: "#EF4444"
  },

  error: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 6
  },

  dropdown: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginTop: 15,
    overflow: "hidden"
  },

  saveBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 30,
    elevation: 2
  },

  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  }
});
