import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Modal,
    Alert,
    TextInput,
    RefreshControl,
    ScrollView,
    Linking,
    Platform,
    PermissionsAndroid,
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { instance } from '../Helper/APIHelper';
import AntDesign from 'react-native-vector-icons/AntDesign';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApiPaths from '../Helper/ApiPaths.json';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import Colorcodes from '../Helper/ColorCodes';

export default function DashboardScreen({ route, navigation }) {
    const [role, setRole] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const [fromDate, setFromDate] = useState(new Date());
    const [toDate, setToDate] = useState(new Date());
    const [showFromPicker, setShowFromPicker] = useState(false);
    const [showToPicker, setShowToPicker] = useState(false);

    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(false);

    const [tokens, setTokens] = useState([]);
    const [tokenPage, setTokenPage] = useState(1);
    const [tokenTotalPages, setTokenTotalPages] = useState(1);
    const [tokenLoading, setTokenLoading] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const [EmergencyModalVisible, setEmergencyModalVisible] = useState(false);

    const [isTokenModalVisible, setIsTokenModalVisible] = useState(false);
    const [tokenCount, setTokenCount] = useState(1);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [statusCounts, setStatusCounts] = useState({
        NotBooked: 0,
        Booked: 0,
        Completed: 0,
        Totaltokens: 0,
        Emergency: 0,
    });

    const [lastFilePath, setLastFilePath] = useState(null);
    const [dateError, setDateError] = useState('');

    const buildQueryParams = () => {
        const params = new URLSearchParams();

        params.append('fromDate', formatDateTokens(fromDate));
        params.append('toDate', formatDateTokens(toDate));

        Object.keys(statusCounts).forEach(key => {
            params.append(`status[${key}]`, statusCounts[key]);
        });

        return params.toString();
    };
    const downloadReport = async () => {
        try {
            setLoading(true);

            const query = buildQueryParams();
            console.log('PAYLOAD =>', query);

            const url = `${instance.defaults.baseURL}tokens/generate?${query}`;

            const fileName = `Token_Report_${Date.now()}.xlsx`;
            const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

            const response = await instance.get(url, {
                responseType: 'blob',
                headers: {
                    Authorization: `Bearer YOUR_TOKEN`,
                },
            });

            const reader = new FileReader();
            reader.readAsDataURL(response.data);

            reader.onloadend = async () => {
                const base64Data = reader.result.split(',')[1];
                await RNFS.writeFile(filePath, base64Data, 'base64');
                setLastFilePath(filePath);
                setLoading(false);
                Alert.alert(
                    'Success',
                    'Excel downloaded successfully',
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                navigation.navigate('ReportListScreen', {filePath});
                            },
                        },
                    ],
                    {
                        cancelable: false,
                    }
                );

                console.log('Saved at:', filePath);
            };

        } catch (error) {
            console.log('DOWNLOAD ERROR:', error);
            setLoading(false);
            Alert.alert('Error', 'Failed to download report');
        }
    };
    // const viewReport = async () => {
    //     if (!lastFilePath) {
    //         Alert.alert('No File', 'Please download a report first');
    //         return;
    //     }

    //     try {
    //         await FileViewer.open(lastFilePath);
    //     } catch (error) {
    //         Alert.alert('Error', 'Cannot open this file');
    //         console.log(error);
    //     }
    // };

    const createRegularToken = async () => {
        try {
            setLoading(true);

            const formatDate = date => {
                const d = new Date(date);
                const day = String(d.getDate()).padStart(2, "0");
                const month = String(d.getMonth() + 1).padStart(2, "0");
                const year = d.getFullYear();
                return `${day}-${month}-${year}`;
            };

            const formattedDate = formatDate(selectedDate);
            const payload = {
                noOfTokens: Number(tokenCount),
                date: formattedDate
            };

            console.log('PAYLOAD =>', payload);
            const res = await instance.post('tokens/generate', payload);

            console.log('RESPONSE =>', res.data);

            if (res.data.success) {
                Alert.alert(
                    'Success',
                    res.data.message || 'Tokens generated successfully'
                );

                setIsTokenModalVisible(false);
                setTokenCount(1);
                setSelectedDate(new Date());
            }

        } catch (err) {
            console.log('ERROR =>', err?.response?.data || err.message);
            Alert.alert(
                'Error',
                err?.response?.data?.message || 'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };

    React.useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: role,
        });
    }, [navigation, role]);

    const createEmergencyToken = async () => {
        try {
            setLoading(true);
            const formatDate = date => {
                const d = new Date(date);
                const day = String(d.getDate()).padStart(2, "0");
                const month = String(d.getMonth() + 1).padStart(2, "0");
                const year = d.getFullYear();
                return `${day}-${month}-${year}`;
            };

            const formattedDate = formatDate(selectedDate);


            const payload = {
                userId: "00000",
                deviceId: "000",
                amount: "100",
                selectedDate: formattedDate
            };
            console.log('PAYLOAD =>', payload);

            const res = await instance.post('tokens/emergency', payload);

            if (res.data.success) {
                Alert.alert(
                    'Success',
                    `Token Created: ${res.data.token.tokenNumber}`
                );
                setEmergencyModalVisible(false);
            }

        } catch (err) {
            console.log(err);
            Alert.alert('Error', 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const formatDateDashboard = (date) => {
        return new Date(date).toISOString().split('T')[0];
    };

    const formatDateTokens = (date) => {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const fetchDashboard = async () => {
        setLoading(true);
        try {
            const url = `/tokens/countByStatus?fromDate=${formatDateDashboard(fromDate)}&toDate=${formatDateDashboard(toDate)}`;
            console.log('Dashboard URL =>', url);

            const response = await instance.get(url);
            console.log('Dashboard Response =>', response.data);

            if (response.data?.success) {
                const d = response.data.data;
                const formattedStats = [
                    { key: 'all', title: 'Total Tokens', value: d.total.count, color: '#368b3b' },
                    // { key: 'totalRevenue', title: 'Total Revenue', value: d.total.revenue, color: '#1b5e20', disable: true },
                    { key: 'NotBooked', title: 'Not Booked', value: d.NotBooked.count, color: '#43a047' },
                    // { key: 'NotBookedAmt', title: 'Not Booked Amt', value: d.NotBooked.revenue, color: '#2e7d32', disable: true },
                    { key: 'Booked', title: 'Booked', value: d.Booked.count, color: '#8e24aa' },
                    // { key: 'Booked', title: 'Booked Revenue', value: d.Booked.revenue, color: '#6a1b9a' },
                    { key: 'Completed', title: 'Completed', value: d.Completed.count, color: '#1e88e5' },
                    // { key: 'CompletedRev', title: 'Completed Rev', value: d.Completed.revenue, color: '#1565c0', disable: true },
                    { key: 'Emergency', title: 'Emergency', value: d.Emergency.count, color: '#e53935' },
                    // { key: 'EmergencyRev', title: 'Emergency Rev', value: d.Emergency.revenue, color: '#c62828', disable: true },
                    { key: 'Paid', title: 'Paid', value: d.Paid.count, color: '#2e7d32' },
                    // { key: 'PaidRev', title: 'Paid Rev', value: d.Paid.revenue, color: '#388e3c', disable: true },
                    // { key: 'Unpaid', title: 'Unpaid', value: d.Unpaid.count, color: '#fb8c00' },
                    // { key: 'UnpaidRev', title: 'Unpaid Rev', value: d.Unpaid.revenue, color: '#ef6c00', disable: true },
                ];
                setStats(formattedStats);
            }
        } catch (error) {
            console.log('Dashboard API Error =>', error?.response || error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTokens = async (page = 1) => {
        if (!fromDate || !toDate) return;

        setTokenLoading(true);
        try {

            const url = `/tokens/tokensByDate?page=${page}&fromDate=${formatDateTokens(fromDate)}&toDate=${formatDateTokens(toDate)}`;
            console.log('Tokens URL =>', url);

            const res = await instance.get(url);

            if (res.data?.success) {
                const fetchedTokens = res.data.tokens;
                setTokens(page === 1 ? fetchedTokens : [...tokens, ...fetchedTokens]);
                setTokenPage(res.data.pagination.currentPage);
                setTokenTotalPages(res.data.pagination.totalPages);
            }
        } catch (error) {
            console.log('Tokens API Error =>', error?.response || error);
        } finally {
            setTokenLoading(false);
        }
    };


    useEffect(() => {
        const getRole = async () => {
            if (route?.params?.role) {
                setRole(route.params.role);
            } else {
                const userString = await AsyncStorage.getItem('user');
                if (userString) {
                    const user = JSON.parse(userString);
                    setRole(user.role);
                }
            }
        };
        getRole();
    }, [route]);

    useEffect(() => {
        if (role) {
            navigation.setOptions({ headerTitle: `${role} Dashboard` });
        }
    }, [navigation, role]);



    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchDashboard();
        await fetchTokens(1);
        setRefreshing(false);
    }, []);

    useEffect(() => {
        fetchDashboard();
        fetchTokens(1);
    }, [fromDate, toDate]);

    const renderStatCard = ({ item }) => (
        <TouchableOpacity
            disabled={item.disable}
            style={[styles.statCard, { backgroundColor: item.color }, item.disable && { opacity: 0.9 }]}
            onPress={async () => {
                const selectedStatus = item.key === 'all' ? 'all' : item.key;
                console.log('Clicked status =>', item.key);

                let related = {};
                try {
                    const res = await instance.get(`/tokens/countByStatus?status=${selectedStatus}&fromDate=${formatDateDashboard(fromDate)}&toDate=${formatDateDashboard(toDate)}`);
                    if (res.data?.success) {
                        related = res.data.data;
                    }
                } catch (err) {
                    console.log('RelatedData API Error =>', err);
                }


                navigation.navigate('TokenScreen', {
                    status: selectedStatus,
                    fromDate: formatDateTokens(fromDate),
                    toDate: formatDateTokens(toDate),
                });
            }}
        >
            <View style={{ alignItems: 'center' }}>
                <Text style={styles.statTitle}> {item.title}</Text>
                <Text style={styles.statValue}>{item.value}</Text>
            </View>
        </TouchableOpacity>

    );

    return (
        <View style={{ backgroundColor: Colorcodes.White }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 12 }}>
                <Text style={[styles.header, { textTransform: 'capitalize', marginLeft: 12 }]}>{role} Dashboard</Text>
                {/* <AntDesign name="logout" size={24} color="black" style={{ position: 'absolute', right: 16, top: 12 }}
                            onPress={async () => {
                                await AsyncStorage.removeItem('token');
                                await AsyncStorage.removeItem('user');
                                await AsyncStorage.removeItem('role');

                                navigation.replace('Login');
                            }} /> */}
                <AntDesign
                    name="logout"
                    size={24}
                    color={Colorcodes.Red}
                    style={{ position: 'absolute', right: 16, top: 12 }}
                    onPress={() => setShowLogoutModal(true)}
                />

            </View>
            <View style={{ borderBottomWidth: 2, borderColor: Colorcodes.Gray, marginBottom: 10 }} />
            <ScrollView
                // contentContainerStyle={{ backgroundColor: Colorcodes.White }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}

            >
                <View style={styles.container}>


                    {/* {fromDate && toDate ? (
                        <View>
                            <TouchableOpacity onPress={downloadDocument} style={styles.documentBtn}>
                                <Text style={styles.documentBtnText}>Document Tokens</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null} */}


                    <View style={styles.filterRow}>
                        <TouchableOpacity
                            style={styles.dateBox}
                            onPress={() => setShowFromPicker(true)}
                        >
                            <Text style={styles.dateText}>From: {formatDateDashboard(fromDate)}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.dateBox}
                            onPress={() => setShowToPicker(true)}
                        >
                            <Text style={styles.dateText}>To: {formatDateDashboard(toDate)}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.refreshBtn} onPress={() => { fetchDashboard(); fetchTokens(1); }}>
                            <Text style={styles.refreshText}>
                                {loading || tokenLoading ? 'Loading...' : 'Refresh'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    {dateError !== "" && (
                        <Text style={{ color: "red", marginLeft: 15, marginBottom: 10, fontSize: 13 }}>
                            {dateError}
                        </Text>
                    )}




                    <FlatList
                        data={stats}
                        renderItem={renderStatCard}
                        keyExtractor={(item, index) => index.toString()}
                        numColumns={2}
                        contentContainerStyle={{ paddingBottom: 12 }}
                    />

                    {/* TOKENS LIST */}
                    {/* <Text style={styles.sectionHeader}>Recent Tokens</Text> */}
                    {/* <FlatList
        data={tokens}
        renderItem={renderToken}
        keyExtractor={(item) => item._id}
        onEndReached={loadMoreTokens}
        onEndReachedThreshold={0.5}
        ListFooterComponent={tokenLoading ? <ActivityIndicator size="small" color="#000" /> : null}
        contentContainerStyle={{ paddingBottom: 20, marginHorizontal: 12 }}
      /> */}

                    <DateTimePickerModal
                        isVisible={showFromPicker}
                        mode="date"
                        date={fromDate ? fromDate : new Date()}
                        onConfirm={(date) => {
                            setFromDate(date); setShowFromPicker(false);
                            if (toDate && date > toDate) {
                                setDateError("From date cannot be greater than To date");
                            } else {
                                setDateError("");
                            }
                        }}

                        onCancel={() => setShowFromPicker(false)}

                    />

                    <DateTimePickerModal
                        isVisible={showToPicker}
                        mode="date"
                        date={toDate ? toDate : new Date()}
                        onConfirm={(date) => {
                            if (!fromDate) {
                                setDateError("Please select From date first");
                                setShowToPicker(false);
                                return;
                            }
                            if (date < fromDate) {
                                setDateError("To date cannot be less than From date");
                                setShowToPicker(false);
                                return;
                            }
                            setToDate(date);
                            setDateError("");

                            setShowToPicker(false);
                        }}
                        onCancel={() => setShowToPicker(false)}
                    />
                </View>

            </ScrollView>
            <TouchableOpacity
                onPress={downloadReport}
                disabled={loading}
                style={{ padding: 6, backgroundColor: Colorcodes.InputBorder, width: 100, height: 100, borderRadius: 50, borderWidth: 0.2, elevation: 2, alignItems: 'center', justifyContent: 'center' }}
            >
                <View>
                    <Text>Download </Text>
                </View>

            </TouchableOpacity>

            <View style={{ marginHorizontal: 10 }}>
                <TouchableOpacity onPress={() => setEmergencyModalVisible(true)}>
                    <View style={styles.CreateEmergencyTokenBtn}>
                        <Text style={{ color: '#fff' }}>Create Emergency Token</Text>
                    </View>
                </TouchableOpacity>

                {/* <TouchableOpacity onPress={() => setIsTokenModalVisible(true)}>
                            <View style={styles.createNormalTokenBtn}>
                                <Text style={styles.btnText}>Regular Token</Text>
                            </View>
                        </TouchableOpacity> */}

            </View>

            <Modal visible={showLogoutModal} transparent animationType="fade">
                <View style={{
                    flex: 1,
                    backgroundColor: Colorcodes.lightBlack,
                    justifyContent: "center",
                    alignItems: "center"
                }}>
                    <View style={{
                        width: "80%",
                        backgroundColor: Colorcodes.White,
                        borderRadius: 10,
                        padding: 20
                    }}>
                        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
                            Confirm Logout
                        </Text>

                        <Text style={{ fontSize: 14, color: Colorcodes.Gray, marginBottom: 20 }}>
                            Are you sure you want to logout?
                        </Text>

                        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                            <TouchableOpacity
                                onPress={() => setShowLogoutModal(false)}
                                style={{
                                    flex: 1,
                                    padding: 12,
                                    backgroundColor: Colorcodes.InputBorder,
                                    borderRadius: 6,
                                    marginRight: 10,
                                    alignItems: "center"
                                }}
                            >
                                <Text style={{ fontWeight: "600" }}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={async () => {
                                    await AsyncStorage.removeItem('token');
                                    await AsyncStorage.removeItem('user');
                                    await AsyncStorage.removeItem('role');
                                    setShowLogoutModal(false);
                                    navigation.replace('Login');
                                }}
                                style={{
                                    flex: 1,
                                    padding: 12,
                                    backgroundColor: Colorcodes.Orange,
                                    borderRadius: 6,
                                    alignItems: "center"
                                }}
                            >
                                <Text style={{ color: Colorcodes.White, fontWeight: "600" }}>
                                    Yes, Logout
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal
                transparent
                visible={EmergencyModalVisible}
                animationType="fade"
                onRequestClose={() => setEmergencyModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>
                            Create Emergency Token?
                        </Text>

                        <View style={styles.row}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setEmergencyModalVisible(false)}
                            >
                                <Text>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.emergencyBtn}
                                onPress={createEmergencyToken}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={{ color: '#fff' }}>
                                        Emergency Token
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
            <Modal visible={isTokenModalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.tokenModalContainer}>

                        <Text style={styles.modalTitle}>Token Generation Summary</Text>

                        <Text style={styles.label}>Number of Tokens</Text>
                        <TextInput
                            style={styles.Generalinput}
                            keyboardType="number-pad"
                            value={String(tokenCount)}
                            onChangeText={(val) => setTokenCount(Number(val))}
                        />

                        <Text style={styles.label}>Select Date</Text>
                        <TouchableOpacity
                            style={styles.dateInput}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text>{selectedDate.toLocaleDateString('en-CA')}</Text>
                        </TouchableOpacity>

                        {showDatePicker && (
                            <DateTimePicker
                                value={selectedDate}
                                mode="date"
                                onChange={(event, date) => {
                                    setShowDatePicker(false);
                                    if (date) setSelectedDate(date);
                                }}
                            />
                        )}

                        <View style={styles.modalBtnRow}>
                            <TouchableOpacity
                                style={styles.generalcancelBtn}
                                onPress={() => setIsTokenModalVisible(false)}
                            >
                                <Text>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.generateBtn}
                                onPress={createRegularToken}
                                disabled={loading}
                            >
                                <Text style={{ color: '#fff' }}>
                                    {loading ? 'Generating...' : 'Generate Token'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                    </View>
                </View>
            </Modal>
        </View>
    );
}


const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f4f6f8' },
    header: { padding: 12, backgroundColor: Colorcodes.White, fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginVertical: 12 },
    CreateEmergencyTokenBtn: { backgroundColor: '#ffcc00', padding: 6, borderRadius: 8 },
    createNormalTokenBtn: { backgroundColor: '#00cc66', padding: 6, borderRadius: 8 },
    filterRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 12 },
    dateBox: { flex: 1, backgroundColor: '#fff', padding: 10, borderRadius: 8, marginRight: 6, elevation: 2 },
    dateText: { fontSize: 12, fontWeight: '600' },
    refreshBtn: { backgroundColor: '#3f51b5', padding: 10, borderRadius: 8 },
    refreshText: { color: '#fff', fontWeight: '600' },
    statCard: { flex: 1, margin: 8, borderRadius: 12, padding: 16 ,backgroundColor:Colorcodes.White},
    statTitle: { color: '#fff', fontSize: 13 },
    statValue: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 6 },
    sectionHeader: { marginLeft: 12, fontSize: 16, fontWeight: 'bold', marginTop: 12 },
    tokenCard: { padding: 12, marginVertical: 6, borderWidth: 1, borderRadius: 8, backgroundColor: '#fff' },
    CreateEmergencyTokenBtn: {
        backgroundColor: 'red',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center'
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center'
    },

    modalBox: {
        width: '80%',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10
    },

    modalTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center'
    },

    row: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    cancelBtn: {
        flex: 1,
        marginRight: 10,
        padding: 12,
        borderRadius: 6,
        backgroundColor: '#eee',
        alignItems: 'center'
    },

    emergencyBtn: {
        flex: 1,
        padding: 12,
        borderRadius: 6,
        backgroundColor: 'red',
        alignItems: 'center'
    },


    btnText: { color: '#fff', fontWeight: 'bold' },


    tokenModalContainer: {
        width: '90%',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
    },

    //   modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    label: { marginTop: 10, marginBottom: 5, fontWeight: '600' },

    Generalinput: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 10,
    },

    dateInput: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
    },

    modalBtnRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },

    generalcancelBtn: {
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#eee',
        width: '45%',
        alignItems: 'center',
    },

    generateBtn: {
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#5B3FFF',
        width: '45%',
        alignItems: 'center',
    },

});
