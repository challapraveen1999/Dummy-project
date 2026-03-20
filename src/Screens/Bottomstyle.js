// import React from "react";
// import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from "react-native";
// import AntDesign from "react-native-vector-icons/AntDesign";
// import Feather from "react-native-vector-icons/Feather";
// import Ionicons from "react-native-vector-icons/Ionicons";

// const { width } = Dimensions.get("window");

// export default function BottomBar() {
//   return (
//     <View style={styles.container}>

//       {/* Fake curve cut */}
//       <View style={styles.cutCircle} />

//       {/* Main Bar */}
//       <View style={styles.bar}>
//         <Tab icon={<AntDesign name="home" />} label="Home" />
//         <Tab icon={<Feather name="message-circle" />} label="Chats" />
//         <View style={{ width: 70 }} />
//         <Tab icon={<Ionicons name="people-outline" />} label="Stories" />
//         <Tab icon={<AntDesign name="user" />} label="Profile" />
//       </View>

//       {/* Floating Center Button */}
//       <View style={styles.centerBtn}>
//         <AntDesign name="heart" size={26} color="#fff" />
//       </View>

//     </View>
//   );
// }

// function Tab({ icon, label }) {
//   return (
//     <TouchableOpacity style={styles.tab}>
//       {React.cloneElement(icon, { size: 22, color: "#999" })}
//       <Text style={styles.label}>{label}</Text>
//     </TouchableOpacity>
//   );
// }
// const styles = StyleSheet.create({
//   container: {
//     position: "absolute",
//     bottom: 0,
//     width,
//     height: 100,
//     alignItems: "center",
//   },

//   bar: {
//     position: "absolute",
//     bottom: 0,
//     width: "100%",
//     height: 70,
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 30,
//     borderTopRightRadius: 30,
//     flexDirection: "row",
//     justifyContent: "space-around",
//     alignItems: "center",
//     paddingHorizontal: 10,
//     elevation: 15,
//   },

//   cutCircle: {
//     position: "absolute",
//     bottom: 20,
//     alignSelf: "center",
//     width: 90,
//     height: 90,
//     borderRadius: 45,
//     backgroundColor: "#F2F2F2",   
//     zIndex: 1,
//   },

//   centerBtn: {
//     position: "absolute",
//     bottom: 35,
//     alignSelf: "center",
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: "#C1004D",
//     justifyContent: "center",
//     alignItems: "center",
//     zIndex: 2,
//     elevation: 0,
//   },

//   tab: {
//     alignItems: "center",
//     width: 60,
//   },

//   label: {
//     fontSize: 12,
//     color: "#999",
//     marginTop: 2,
//   },
// });

// import React, { useEffect, useState } from "react";
// import { View, Text, ActivityIndicator, FlatList, StyleSheet } from "react-native";
// import {instance} from "../Helper/APIHelper";

// const UsersScreen = () => {
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const fetchUsers = async () => {
//     try {
//       setLoading(true);
//       const response = await instance.get("https://token-saas-user-service-dev-api.ratnamstaging.in/api/users/doctors"); // replace with your endpoint
//       if (response.data.success) {
//         setUsers(response.data.data);
//       } else {
//         setError(response.data.error || "Failed to fetch users");
//       }
//     } catch (err) {
//       console.log(err.response?.data || err.message);
//       setError(err.response?.data?.error || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   const renderItem = ({ item }) => (
//     <View style={styles.itemContainer}>
//       <Text style={styles.name}>
//         {item.firstName || "N/A"} {item.lastName}
//       </Text>
//       <Text>Email: {item.email}</Text>
//       <Text>Phone: {item.phone}</Text>
//       <Text>Role: {item.role}</Text>
//       <Text>Status: {item.status}</Text>
//       <Text>Experience: {item.experienceYears} years</Text>
//       <Text>Last Login: {new Date(item.lastLogin).toLocaleString()}</Text>
//     </View>
//   );

//   if (loading) return <ActivityIndicator style={styles.loader} size="large" color="#0000ff" />;
//   if (error) return <Text style={[styles.loader, { color: "red" }]}>{error}</Text>;

//   return (
//     <FlatList
//       data={users}
//       keyExtractor={(item) => item._id}
//       renderItem={renderItem}
//       contentContainerStyle={{ padding: 16 }}
//       ListEmptyComponent={<Text>No users found</Text>}
//     />
//   );
// };

// const styles = StyleSheet.create({
//   loader: { flex: 1, justifyContent: "center", alignItems: "center" },
//   itemContainer: { backgroundColor: "#f0f0f0", padding: 12, borderRadius: 8, marginBottom: 10 },
//   name: { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
// });

// export default UsersScreen;

import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableWithoutFeedback
} from "react-native";
import Feather from "react-native-vector-icons/Feather";

const { width, height } = Dimensions.get("window");
const DRAWER_WIDTH = width * 0.7;   // 70%

export default function CustomDrawer() {
  const [open, setOpen] = useState(false);
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  const openDrawer = () => {
    setOpen(true);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(translateX, {
      toValue: -DRAWER_WIDTH,
      duration: 300,
      useNativeDriver: true
    }).start(() => setOpen(false));
  };

  return (
    <View style={{ flex: 1 }}>
      
      {/* TOP HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={openDrawer}>
          <Feather name="menu" size={28} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Dashboard</Text>
      </View>

      {/* MAIN SCREEN */}
      <View style={styles.content}>
        <Text>Main Screen Content Here</Text>
      </View>

      {/* BACKDROP (30% AREA) */}
      {open && (
        <TouchableWithoutFeedback onPress={closeDrawer}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>
      )}

      {/* DRAWER (70%) */}
      <Animated.View
        style={[
          styles.drawer,
          { transform: [{ translateX }] }
        ]}
      >
        <Text style={styles.drawerTitle}>Menu</Text>

        <TouchableOpacity style={styles.item}>
          <Text>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item}>
          <Text>Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item}>
          <Text>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item}>
          <Text>Logout</Text>
        </TouchableOpacity>
      </Animated.View>

    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    height: 60,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    elevation: 5
  },
  title: {
    fontSize: 18,
    marginLeft: 15,
    fontWeight: "bold"
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },

  overlay: {
    position: "absolute",
    right: 0,
    width: width * 0.3,   // 30%
    height: height,
    backgroundColor: "rgba(0,0,0,0.4)"
  },

  drawer: {
    position: "absolute",
    left: 0,
    width: width * 0.7,
    height: height,
    backgroundColor: "#fff",
    padding: 20,
    elevation: 10
  },

  drawerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20
  },

  item: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: "#eee"
  }
});
