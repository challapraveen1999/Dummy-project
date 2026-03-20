
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  RefreshControl
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {instance} from "../Helper/APIHelper";
import AntDesign from "react-native-vector-icons/AntDesign";
import Feather from "react-native-vector-icons/Feather";
import Colorcodes from "../Helper/ColorCodes";
import DateTimePicker from "@react-native-community/datetimepicker";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Fontisto from "react-native-vector-icons/Fontisto";
import Entypo from "react-native-vector-icons/Entypo";
const { width, height } = Dimensions.get("window");
const DRAWER_WIDTH = width * 0.7;

const AdminHome = ({ navigation }) => {

  const [open, setOpen] = useState(false);
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;


  const [user, setUser] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  //addons
  const [emergencyList, setEmergencyList] = useState([]);
  const [loadingEmergency, setLoadingEmergency] = useState(false);
  const [emergencyModal, setEmergencyModal] = useState(false);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [organizationId, setOrganizationId] = useState("");
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  const [tokenCount, setTokenCount] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [dashboard, setDashboard] = useState({
    totalTokens: 0,
    completedTokens: 0,
    emergencyTokens: 0,
    totalDoctors: 0
  });
  const [doctorTokens, setDoctorTokens] = useState([]);
  const [tokenStats, setTokenStats] = useState({
    total: 0,
    booked: 0,
    completed: 0,
    emergency: 0,
    other: 0
  });
  const [loadingStats, setLoadingStats] = useState(false);

  const fetchDoctorTokenStats = async () => {

    if (!selectedDoctor || !selectedDate) return;

    try {
      setLoadingStats(true);

      const date = formatDate(selectedDate);


      const res = await instance.get(
        `tokens/tokensByDate?fromDate=${date}&toDate=${date}&userId=${selectedDoctor._id}&page=1&pageSize=1000`
      );
      console.log("Doctor Token Filter Response =>", res.data);

      // const res = await instance.post(`tokens/tokensByDate?fromDate=${date}&toDate=${date}&userId=${selectedDoctor._id}`, payload);

      if (res.data.success) {
        const tokens = res.data.tokens || [];
        setDoctorTokens(tokens);

        const total = res.data.pagination?.total || tokens.length;
        const booked = tokens.filter(t => t.status === "Booked").length;
        const completed = tokens.filter(t => t.status === "Completed").length;
        const emergency = tokens.filter(t => t.isEmergency === true).length;
        const other = total - (booked + completed + emergency);
        setTokenStats({
          total,
          booked,
          completed,
          emergency,
          other
        });
      }
    } catch (error) {
      console.log("FilterByDate API Error =>", error.response?.data || error);
    } finally {
      setLoadingStats(false);
    }
  };


  const onDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) setSelectedDate(date);
  };
  const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const fetchDashboard = async () => {
    try {
      const today = new Date().toLocaleDateString("en-CA");
      const res = await instance.get(`tokens/dashboard/stats?date=${today}`);

      console.log("Dashboard API =>", res.data);

      if (res.data?.success) {
        setDashboard(res.data.data);
      }
    } catch (err) {
      console.log("Dashboard API error", err);
    }
  };

  const fetchEmergencyTokens = async () => {
    try {
      setLoadingEmergency(true);

      const payload = {
        organizationId: organizationId,
        status: "Emergency",
        selectedDate: formatDate(selectedDate),
      };
      console.log("Emergency Payload =>", payload);

      const response = await instance.post("tokens/byStatus", payload);

      console.log("Emergency Response =>", response.data);

      if (response.data.success) {
        setEmergencyList(response.data.tokens);
      } else {
        setEmergencyList([]);
      }
    } catch (error) {
      console.log("Emergency API Error =>", error.response?.data || error);
      setEmergencyList([]);
    } finally {
      setLoadingEmergency(false);
    }
  };
  const handleGenerateTokens = async () => {
    if (!selectedDoctor) {
      Alert.alert("Validation", "Please select a doctor");
      return;
    }

    if (!tokenCount || tokenCount <= 0) {
      Alert.alert("Validation", "Enter valid number of tokens");
      return;
    }

    try {
      const payload = {
        noOfTokens: Number(tokenCount),
        date: formatDate(selectedDate),
        userId: selectedDoctor._id
      };

      console.log("Generate Token Payload =>", payload);
      const response = await instance.post("/tokens/generate", payload);

      console.log("Generate Token Response =>", response.data);

      if (response.data.success) {
        Alert.alert("Success", response.data.message);

        setShowGenerateModal(false);

        setSelectedDoctor(null);
        setTokenCount("");
        setShowDoctorDropdown(false);

        fetchDashboard && fetchDashboard();
      } else {
        Alert.alert("Error", response.data.message || "Failed to generate tokens");
      }
    } catch (error) {
      console.log("Generate Token API Error =>", error.response?.data || error);
      Alert.alert("Error", "Something went wrong while generating tokens");
    }
  };


  const openDrawer = () => {
    setOpen(true);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(translateX, {
      toValue: -DRAWER_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setOpen(false));
  };

  const getUser = async () => {
    const data = await AsyncStorage.getItem("user");
    if (data) {
      const u = JSON.parse(data);
      setUser(u);
      setOrganizationId(u.organizationId);
    }
  };
  const fetchDoctors = async () => {
    try {
      const res = await instance.get("https://token-saas-user-service-dev-api.ratnamstaging.in/api/users/doctors");
      console.log("Doctor API Response:========", res.data.data);

      if (res.data?.success) {
        console.log("Doctor list:", res.data.data);

        setDoctors(res.data.data || []);
      }
    } catch (err) {
      console.log("Doctor API Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove(['token', 'user', 'role']);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (e) {
      console.log("Logout error", e);
    }
  };

  useEffect(() => {
    getUser();
    fetchDoctors();
    fetchDashboard();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      await getUser();
      await fetchDashboard();
      await fetchDoctors();
    } catch (e) {
      console.log("Refresh Error =>", e);
    }

    setRefreshing(false);
  };

  useEffect(() => {
    let data = doctors;
    if (selectedDoctor) {
      data = data.filter(
        d => d._id === selectedDoctor._id
      );
    }

    setFilteredDoctors(data);
  }, [selectedDoctor, doctors, selectedDate]);


  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchDoctorTokenStats();
    }
  }, [selectedDoctor, selectedDate]);

  // const renderDoctor = ({ item }) => (
  //   <TouchableOpacity
  //     style={styles.itemContainer}
  //     onPress={() => navigation.navigate("DoctorDetails", { doctor: item })}
  //   >
  //     <Text style={styles.name}>
  //       {item.firstName} {item.lastName}
  //     </Text>
  //     {/* <Text>Email: {item.email}</Text>
  //     <Text>Phone: {item.phone}</Text>
  //     <Text>Status: {item.status}</Text> */}
  //   </TouchableOpacity>
  // );

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={["#000"]}
        />
      }
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={openDrawer}>
            <Feather name="menu" size={26} />
          </TouchableOpacity>

          <Text style={styles.title}>{user?.role} Dashboard</Text>

          {/* <TouchableOpacity onPress={() => navigation.navigate("AdminProfile", { user })} style={{ alignItems: "center" }}> */}
          <TouchableOpacity onPress={() => navigation.navigate("Bottomstyle", { user })} style={{ alignItems: "center" }}>
            <AntDesign name="user" size={26} />
            <Text style={{ fontSize: 14, textAlign: "center" }}>{user?.firstName}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.dashboardRow}>

          <TouchableOpacity
            style={styles.dashboardBox1}
            onPress={() => navigation.navigate("DoctorListScreen")}
          >
            <Text style={styles.boxNumber}>
              {loading ? "…" : doctors?.length || 0}
            </Text>
            <Text style={styles.boxLabel}>Total Doctors</Text>
          </TouchableOpacity>

          <View style={styles.dashboardBox2}>
            <Text style={styles.boxNumber}>
              {dashboard.emergencyTokens}
            </Text>
            <Text style={styles.boxLabel}>Emergency</Text>

            <TouchableOpacity
              style={styles.viewBtn}
              onPress={() => {
                fetchEmergencyTokens();
                setEmergencyModal(true);
              }}
            >
              <Text style={styles.viewText}>View</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.dashboardRow}>
          <View style={styles.dashboardBox3}>
            <Text style={styles.boxNumber}>
              {dashboard.totalTokens}
            </Text>
            <Text style={styles.boxLabel}>Total Tokens</Text>
          </View>

          <View style={styles.dashboardBox4}>
            <Text style={styles.boxNumber}>
              {dashboard.completedTokens}
            </Text>
            <Text style={styles.boxLabel}>Completed</Text>
          </View>
        </View>


        <View style={styles.filterCard}>
          <Text style={styles.title}>Token Filter By Doctor</Text>

          <TouchableOpacity
            style={styles.dateBox}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
            <Feather name="calendar" size={22} />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              onChange={onDateChange}
            />
          )}

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowDoctorDropdown(!showDoctorDropdown)}
          >
            <Text style={styles.dropdownText}>
              {selectedDoctor
                ? `${selectedDoctor.firstName} ${selectedDoctor.lastName}`
                : "Select Doctor"}
            </Text>
            <Feather name="chevron-down" size={22} />
          </TouchableOpacity>

          {showDoctorDropdown && (
            <View style={styles.dropdownList}>
              <View style={{ flex: 1, height: 220 }}>
                <ScrollView style={{ marginBottom: 15, position: 'relative' }}
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                  showsVerticalScrollIndicator={true}
                >
                  {doctors.map(doc => (
                    <TouchableOpacity
                      key={doc._id}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setSelectedDoctor(doc);
                        setShowDoctorDropdown(false);
                      }}
                    >
                      <Text>{doc.firstName} {doc.lastName}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          )}
        </View>

        {selectedDoctor && (
          <View style={styles.distributionCard}>
            <Text style={styles.distributionTitle}>Token Distribution</Text>

            {loadingStats ? (
              <ActivityIndicator size="large" />
            ) : (
              <View style={styles.distributionRow}>

                <View style={styles.circle}>
                  <Text style={styles.totalText}>{tokenStats.total}</Text>
                  <Text>Total Tokens</Text>
                </View>

                <View style={styles.stats}>
                  <Text style={styles.booked}>🔵 Booked: {tokenStats.booked}</Text>
                  <Text style={styles.completed}>🟢 Completed: {tokenStats.completed}</Text>
                  <Text style={styles.emergency}>🔴 Emergency: {tokenStats.emergency}</Text>
                  <Text style={styles.other}>⚪ Other: {tokenStats.other}</Text>
                </View>
              </View>
            )}
          </View>
        )}


        {open && (
          <View style={styles.drawerOverlay}>
            <Animated.View
              style={[
                styles.drawer,
                { transform: [{ translateX }] }
              ]}
            >
              <Text style={styles.drawerTitle}>
                {user?.firstName || "Admin"}
              </Text>

              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  closeDrawer();
                  navigation.navigate("AdminHome");
                }}
              >
                <Text><Feather name="grid" size={18} /> Dashboard</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  closeDrawer();
                  navigation.navigate("DoctorListScreen");
                }}
              >
                <Text> <Fontisto name="doctor" size={18} /> DoctorsList</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.drawerItem}
                onPress={() => setShowGenerateModal(true)}>
                <Text>
                  <MaterialIcons name="token" size={21} /> Generate Tokens</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerItem}
                onPress={() => navigation.navigate("DeviceList")}>
                <Text>
                  <MaterialIcons name="devices" size={21} /> Device List</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerItem}
                onPress={() => navigation.navigate("Kiosk")}>
                <Text>
                  <Entypo name="classic-computer" size={21} /> Kiosk</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={logout}
              >
                <Text style={{ color: "red" }}>
                  <AntDesign name="logout" size={18} /> Logout
                </Text>
              </TouchableOpacity>

            </Animated.View>
            <TouchableOpacity
              style={{
                width: width * 0.3,
                height: "100%",
                // backgroundColor: "rgba(0,0,0,0.4)"
              }}
              activeOpacity={1}
              onPress={closeDrawer}
            />
          </View>
        )}


        <Modal visible={emergencyModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.tableModalBox}>

              <Text style={styles.modalTitle}>Emergency Tokens</Text>
              <View style={styles.tableHeader}>
                <Text style={styles.th}>Token</Text>
                <Text style={styles.th}>Doctor</Text>
                {/* <Text style={styles.th}>Patient</Text> */}
                <Text style={styles.th}>Status</Text>
                <Text style={styles.th}>Date</Text>
              </View>

              {/* Table Rows */}
              {loadingEmergency ? (
                <ActivityIndicator size="large" style={{ marginTop: 30 }} />
              ) : emergencyList.length === 0 ? (
                <Text style={{ textAlign: "center", marginTop: 20 }}>
                  No Emergency Tokens
                </Text>
              ) : (
                <FlatList
                  data={emergencyList}
                  keyExtractor={(item) => item._id}
                  renderItem={({ item }) => (
                    <View style={styles.tableRow}>
                      <Text style={styles.td}>#{item.tokenNumber}</Text>

                      <Text style={styles.td}>
                        {item.userInfo?.firstName || "N/A"}
                      </Text>

                      {/* <Text style={styles.td}>N/A</Text> */}

                      <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>Emergency</Text>
                      </View>

                      <Text style={styles.td}>
                        {new Date(item.bookedAt).toLocaleDateString()}
                      </Text>
                    </View>
                  )}
                />
              )}

              {/* Close Button */}
              <TouchableOpacity
                style={styles.closeLink}
                onPress={() => setEmergencyModal(false)}
              >
                <Text style={styles.closeText}>CLOSE</Text>
              </TouchableOpacity>

            </View>
          </View>
        </Modal>

        <Modal
          visible={showGenerateModal}
          transparent
          animationType="fade"
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Generate Tokens</Text>
                <TouchableOpacity onPress={() => setShowGenerateModal(false)}>
                  <Feather name="x" size={22} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowDoctorDropdown(!showDoctorDropdown)}
              >
                <Text style={styles.dropdownText}>
                  {selectedDoctor
                    ? `${selectedDoctor.firstName} ${selectedDoctor.lastName}`
                    : "Select Doctor"}
                </Text>
                <Feather name="chevron-down" size={20} />
              </TouchableOpacity>

              {showDoctorDropdown && (
                <View style={styles.dropdownList}>
                  <View style={{ flex: 1 }}>
                    <ScrollView
                      nestedScrollEnabled
                      keyboardShouldPersistTaps="handled"
                    >
                      {doctors.map(doc => (
                        <TouchableOpacity
                          key={doc._id}
                          style={styles.dropdownItem}
                          onPress={() => {
                            setSelectedDoctor(doc);
                            setShowDoctorDropdown(false);
                          }}
                        >
                          <Text>{doc.firstName} {doc.lastName}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={styles.dateBox}
                onPress={() => setShowDatePicker(true)}
              >
                <Text>{formatDate(selectedDate)}</Text>
                <Feather name="calendar" size={20} />
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display="default"
                  minimumDate={new Date()}
                  onChange={onDateChange}
                />
              )}

              {/* Tokens Input */}
              <TextInput
                placeholder="Number of Tokens"
                keyboardType="numeric"
                value={tokenCount}
                onChangeText={setTokenCount}
                style={styles.input}
              />

              {/* Buttons */}
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowGenerateModal(false)}
                >
                  <Text>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.generateBtn}
                  onPress={handleGenerateTokens}
                >
                  <Text style={{ color: "#fff" }}>Generate Tokens</Text>
                </TouchableOpacity>
              </View>

            </View>
          </View>
        </Modal>



      </View>
    </ScrollView>
  );
};

export default AdminHome;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colorcodes.White },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: Colorcodes.InputBG,
  },
  name: { fontSize: 16, fontWeight: "bold" },
  drawerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    zIndex: 9999,
    // elevation: 50,
    // backgroundColor: "rgba(0,0,0,0.4)",
  },
  drawer: {
    width: width * 0.7,
    height: "100%",
    backgroundColor: Colorcodes.White,
    padding: 20,
    zIndex: 10000,
    elevation: 100,
  },

  drawerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },

  drawerItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: Colorcodes.InputBG,
  },
  dashboardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    marginTop: 10,
  },

  dashboardBox1: {
    width: "48%",
    backgroundColor: Colorcodes.LightGreen,
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
  },
  dashboardBox2: {
    width: "48%",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    backgroundColor: Colorcodes.Orange,

  },
  dashboardBox3: {
    width: "48%",
    backgroundColor: Colorcodes.lightOrange,
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
  },
  dashboardBox4: {
    width: "48%",
    backgroundColor: Colorcodes.AppThemeColor,

    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },

  boxNumber: {
    fontSize: 26,
    fontWeight: "bold",
    color: Colorcodes.White,
  },

  boxLabel: {
    fontSize: 14,
    color: Colorcodes.White,
    marginTop: 5,
  },

  viewBtn: {
    marginTop: 10,
    backgroundColor: Colorcodes.White,
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 10,
  },

  viewText: {
    color: Colorcodes.AppThemeColor,
    fontWeight: "bold",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: Colorcodes.lightBlack,
    justifyContent: "center",
    alignItems: "center",
  },
  tableModalBox: {
    backgroundColor: "#fff",
    width: "95%",
    borderRadius: 10,
    padding: 15,
  },

  modalBox: {
    width: "90%",
    backgroundColor: Colorcodes.White,
    borderRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },

  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingBottom: 8,
  },
  th: {
    flex: 1,
    fontWeight: "600",
    color: "#444",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },

  td: {
    flex: 1,
    color: "#333",
  },
  statusBadge: {
    flex: 1,
    backgroundColor: "#ffe5e5",
    paddingVertical: 4,
    borderRadius: 20,
    alignItems: "center",
  },

  statusText: {
    color: Colorcodes.Red,
    fontSize: 10,
    fontWeight: "600",
  },

  closeLink: {
    alignSelf: "flex-end",
    marginTop: 15,
  },
  closeText: {
    color: "#1e88e5",
    fontWeight: "600",
    fontSize: 16,
  },
  emergencyItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: Colorcodes.InputBG,
  },


  filterCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    elevation: 4,
    zIndex: 10,
    position: "relative",
    // overflow:'hidden',
    // height: '60%',
    marginHorizontal: 15,
    marginVertical: 15
  },
  distributionCard: {
    backgroundColor: "#fff",
    padding: 15,
    margin: 15,
    borderRadius: 12,
    elevation: 5
  },
  distributionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15
  },
  distributionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  circle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 12,
    borderColor: "#eee",
    justifyContent: "center",
    alignItems: "center"
  },
  totalText: {
    fontSize: 28,
    fontWeight: "bold"
  },
  stats: {
    marginLeft: 15
  },
  booked: { color: "#2979ff", marginBottom: 6 },
  completed: { color: "#00c853", marginBottom: 6 },
  emergency: { color: "#d50000", marginBottom: 6 },
  other: { color: "#999", marginBottom: 6 },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15
  },
  dateBox: {
    borderWidth: 1,
    borderColor: Colorcodes.Gray,
    borderRadius: 10,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15
  },
  dateText: {
    fontSize: 16
  },
  dropdown: {
    borderWidth: 1,
    borderColor: Colorcodes.Blue,
    borderRadius: 10,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  dropdownText: {
    fontSize: 16
  },
  dropdownList: {
    position: "absolute",
    top: 160,
    left: 15,
    right: 15,

    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 10,
    zIndex: 999,

    // overflow: "hidden",
  },
  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colorcodes.InputBG
  },
  itemContainer: {
    backgroundColor: Colorcodes.White,
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    elevation: 2
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  // dropdownList: {
  //   position: "absolute",
  //   top: 110,
  //   left: 20,
  //   right: 20,
  //   height: 200,
  //   backgroundColor: "#fff",
  //   borderRadius: 8,
  //   elevation: 10,
  //   zIndex: 999,
  //   overflow: "hidden",
  // },

  dropdownItem: {
    padding: 12,
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
  },

  dateBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },

  cancelBtn: {
    padding: 12,
    marginRight: 10,
  },

  generateBtn: {
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 8,
  },



});
