import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert
} from 'react-native';
import { instance } from '../Helper/APIHelper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DropDownPicker from 'react-native-dropdown-picker';
import Colorcodes from '../Helper/ColorCodes';
import Entypo from 'react-native-vector-icons/Entypo';

export default function TokenScreen({ route, navigation }) {
    const { status = 'all', fromDate, toDate, } = route.params || {};
    const [tokens, setTokens] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedToken, setSelectedToken] = useState(null);
    const [newStatus, setNewStatus] = useState('');
    const [relatedData, setRelatedData] = useState({});


    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([
        { label: 'Booked', value: 'Booked' },
        { label: 'Completed', value: 'Completed' },
        { label: 'Emergency', value: 'Emergency' },
        { label: 'Paid', value: 'Paid' },
        { label: 'NotBooked', value: 'NotBooked' },
        { label: 'Cancelled', value: 'Cancelled' },
    ]);

    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');

    const [paymentMode, setPaymentMode] = useState("cash");
    const [openPayment, setOpenPayment] = useState(false);

    const [paymentItems, setPaymentItems] = useState([
        { label: "💵 Cash", value: "cash" },
        { label: "💳 Online", value: "online" },
    ]);
    const [isPaymentLocked, setIsPaymentLocked] = useState(false);


    const fetchTokens = async (pageNo = 1) => {
        setLoading(true);
        try {
            const url = `https://token-saas-token-service-dev-api.ratnamstaging.in/api/tokens/tokensByDate?page=${pageNo}&fromDate=${fromDate}&toDate=${toDate}&status=${status}`;
            const res = await instance.get(url);

            if (res.data?.success) {
                const fetched = res.data.tokens || [];
                setTokens(pageNo === 1 ? fetched : [...tokens, ...fetched]);
                setPage(res.data.pagination.currentPage);
                setTotalPages(res.data.pagination.totalPages);
            }
        } catch (error) {
            console.log('Token API Error =>', error?.response || error);
        } finally {
            setLoading(false);
        }
    };
    const fetchRelatedData = async () => {
        try {
            const res = await instance.get(`https://token-saas-token-service-dev-api.ratnamstaging.in/api/tokens/countByStatus?status=${status}&fromDate=${fromDate}&toDate=${toDate}`);
            if (res.data?.success) {
                setRelatedData(res.data.data || {});
            }
        } catch (err) {
            console.log('RelatedData API Error =>', err?.response || err);
        }
    };


    useEffect(() => {
        navigation.setOptions({ title: `${status.toUpperCase()} tokens` });
        fetchTokens(1);
        // fetchRelatedData();

    }, [status]);

    const loadMore = () => {
        if (page < totalPages && !loading) {
            fetchTokens(page + 1);
        }
    };

    const openEditModal = (token) => {
        setSelectedToken(token);
        setNewStatus(token.status);
        setCustomerName(token.customerName || "");
        setCustomerPhone(token.customerPhone || "");
        setCustomerEmail(token.customerEmail || "");

        if (token.paymentMode) {
            const mode = token.paymentMode.toLowerCase();
            setPaymentMode(mode);
            setIsPaymentLocked(true);
        } else {
            setPaymentMode(null);
            setIsPaymentLocked(false);
        }

        setOpen(false);
        setOpenPayment(false);
        setModalVisible(true);
    };


    const submitUpdate = async () => {
        if (!customerName || !customerPhone) {
            Alert.alert("Validation", "Customer name and phone are required");
            return;
        }
        try {
            const payload = {
                status: newStatus,
                customerName,
                customerPhone,
                customerEmail,
                tokenId: selectedToken._id,
                paymentMode: paymentMode
            };
            const res = await instance.patch(
                `https://token-saas-token-service-dev-api.ratnamstaging.in/api/tokens/update/status/${selectedToken._id}`,
                payload
            );

            if (res.data?.success) {
                setTokens(prev =>
                    prev.map(t =>
                        t._id === selectedToken._id
                            ? {
                                ...t, status: newStatus, customerName,
                                customerPhone,
                                customerEmail,
                            }
                            : t
                    )
                );
                setModalVisible(false);
            }
        } catch (err) {
            console.log('Update error =>', err);
        }
    };

    const renderToken = ({ item }) => (
        <View style={[
            styles.card,
            item.status === 'Emergency' && styles.emergencyCard
        ]}>
            <View style={styles.row}>
                <Text><Text style={styles.label}>Token:</Text> {item.tokenNumber}</Text>
                <TouchableOpacity onPress={() => openEditModal(item)}>
                    <MaterialIcons name="edit" size={20} color="#000" />
                </TouchableOpacity>
            </View>

            <Text><Text style={styles.label}>Customer:</Text> {item.customerName}</Text>
            {/* <Text><Text style={styles.label}>User:</Text> {item.userInfo?.name}</Text> */}

            <Text style={[
                styles.statusText,
                item.status === 'Emergency' && { color: Colorcodes.Red, fontWeight: 'bold' }
            ]}>
                Status: {item.status}
            </Text>
            <Text><Text style={styles.label}>Amount:</Text> ₹{item.amount}</Text>
            <Text><Text style={styles.label}>Payment Mode:</Text> {item.paymentMode}</Text>

            {/* <Text><Text style={styles.label}>Payment:</Text> {item.paymentMode}</Text> */}
            <Text>
                <Text style={styles.label}>Date:</Text>
                {new Date(item.updatedAt).toLocaleString()}
            </Text>

            {/* <Text><Text style={styles.label}>Created:</Text> {item.createdAt}</Text> */}
            {/* <Text><Text style={styles.label}>customerEmail:</Text> {item.customerEmail}</Text> */}
        </View>
    );

    if (!loading && tokens.length === 0) {
        return (
            <View style={styles.center}>
                <Text style={{ fontSize: 16 }}>
                    No {status} tokens found
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <MaterialIcons name="keyboard-backspace" size={24} style={styles.backText} />
            </TouchableOpacity>
            <View style={styles.filterHeader}>
                <Text style={styles.filterLabel}>Selected Filter:</Text>

                <Text style={[
                    styles.filterValue,
                    status === 'Emergency' && { color: Colorcodes.Red }
                ]}>
                    {status === 'all' ? 'TOTAL TOKENS' : status.toUpperCase()}
                </Text>
            </View>
            {relatedData && Object.keys(relatedData).length > 0 && (
                <View style={{ margin: 12, padding: 12, backgroundColor: Colorcodes.InputBG, borderRadius: 8 }}>
                    <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Related Data:</Text>
                    {Object.entries(relatedData).map(([key, value]) => (
                        <Text key={key}>{key}: {value}</Text>
                    ))}
                </View>
            )}

            <FlatList
                data={tokens}
                keyExtractor={(item) => item._id}
                renderItem={renderToken}
                numColumns={2}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loading ? <ActivityIndicator size="large" /> : null
                }
                contentContainerStyle={{ padding: 12 }}
            />

            <Modal visible={modalVisible} transparent animationType="fade">
                <View style={{
                    flex: 1,
                    backgroundColor: Colorcodes.lightBlack,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                    <View style={{
                        width: '90%',
                        backgroundColor: Colorcodes.ModalBgcolor,
                        borderRadius: 10,
                        // overflow: 'hidden',
                    }}>


                        <View style={{
                            backgroundColor: Colorcodes.Orange,
                            padding: 14,
                            alignItems: 'center',
                        }}>
                            <Text style={{ color: Colorcodes.White, fontSize: 18, fontWeight: 'bold' }}>
                                ✏️ Edit Token
                            </Text>
                        </View>

                        {selectedToken && (
                            <View style={{ padding: 16 }}>


                                <Text style={{ fontSize: 13, color: Colorcodes.Orange, fontWeight: '600' }}>
                                    Token Number
                                </Text>
                                <Text style={{ marginBottom: 8 }}>
                                    {selectedToken.tokenNumber}
                                </Text>


                                <Text style={{ fontSize: 13, color: Colorcodes.Orange, fontWeight: '600' }}>
                                    Customer Name
                                </Text>
                                <TextInput
                                    value={customerName}
                                    onChangeText={setCustomerName}
                                    placeholder="Customer Name"
                                    style={{
                                        backgroundColor: Colorcodes.White,
                                        borderRadius: 6,
                                        padding: 10,
                                        borderWidth: 1,
                                        borderColor: Colorcodes.InputBorder,
                                        marginTop: 4,
                                    }}
                                />


                                <Text style={{
                                    fontSize: 13,
                                    color: Colorcodes.Orange,
                                    fontWeight: '600',
                                    marginTop: 10,
                                }}>
                                    Customer Phone
                                </Text>
                                <TextInput
                                    value={customerPhone}
                                    onChangeText={setCustomerPhone}
                                    keyboardType="phone-pad"
                                    placeholder="Customer Phone"
                                    maxLength={10}
                                    style={{
                                        backgroundColor: Colorcodes.White,
                                        borderRadius: 6,
                                        padding: 10,
                                        borderWidth: 1,
                                        borderColor: Colorcodes.InputBorder,
                                        marginTop: 4,
                                    }}
                                />

                                <Text style={{
                                    fontSize: 13,
                                    color: Colorcodes.Orange,
                                    fontWeight: '600',
                                    marginTop: 10,
                                }}>
                                    Customer Email
                                </Text>
                                <TextInput
                                    value={customerEmail}
                                    onChangeText={setCustomerEmail}
                                    keyboardType="email-address"
                                    placeholder="Customer Email"
                                    style={{
                                        backgroundColor: Colorcodes.White,
                                        borderRadius: 6,
                                        padding: 10,
                                        borderWidth: 1,
                                        borderColor: Colorcodes.InputBorder,
                                        marginTop: 4,
                                    }}
                                />

                                <Text style={{
                                    fontSize: 13,
                                    color: Colorcodes.Orange,
                                    fontWeight: '600',
                                    marginTop: 12,
                                }}>
                                    Status
                                </Text>
                                <DropDownPicker
                                    open={open}
                                    value={newStatus}
                                    items={items}
                                    setOpen={setOpen}
                                    setValue={setNewStatus}
                                    setItems={setItems}
                                    style={{ marginTop: 6, borderColor: Colorcodes.InputBorder, marginBottom: 20 }}
                                    dropDownContainerStyle={{ borderColor: Colorcodes.InputBorder }}

                                />
                                {!open && (
                                    <>
                                        <Text
                                            style={{
                                                fontSize: 13,
                                                fontWeight: "600",
                                                color: Colorcodes.Orange
                                            }}
                                        >
                                            Payment Mode
                                        </Text>
                                        {isPaymentLocked ? (
                                            <View
                                                style={{
                                                    backgroundColor: Colorcodes.InputBG,
                                                    padding: 12,
                                                    borderRadius: 6,
                                                    borderWidth: 1,
                                                    borderColor: Colorcodes.InputBorder,
                                                    marginTop: 6,
                                                }}
                                            >
                                                <Text style={{ fontWeight: "600", color: "#333" }}>
                                                    {paymentMode === "cash" ? "💵 Cash" : "💳 Online"}
                                                </Text>
                                            </View>
                                        ) : (
                                            <DropDownPicker
                                                open={openPayment}
                                                value={paymentMode}
                                                items={paymentItems}
                                                setOpen={setOpenPayment}
                                                setValue={setPaymentMode}
                                                setItems={setPaymentItems}
                                                style={{ marginTop: 6, borderColor: "#ddd" }}
                                                dropDownContainerStyle={{ borderColor: "#ddd" }}
                                                placeholder="Select Payment Mode"
                                            // zIndex={5000}
                                            // zIndexInverse={1000}
                                            />
                                        )}
                                    </>
                                )}


                                <View style={{
                                    backgroundColor: Colorcodes.White,
                                    padding: 10,
                                    borderRadius: 6,
                                    marginTop: 14,
                                    borderLeftWidth: 4,
                                    borderLeftColor: Colorcodes.Orange,
                                }}>
                                    <Text style={{ fontSize: 12, color: Colorcodes.PlaceHolderColor }}>
                                        💡 Changes will be saved after clicking Update Token
                                    </Text>
                                </View>

                                <View style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    marginTop: 18,
                                }}>
                                    <TouchableOpacity
                                        onPress={() => setModalVisible(false)}
                                        style={{
                                            flex: 1,
                                            padding: 12,
                                            borderRadius: 6,
                                            backgroundColor: Colorcodes.InputBG,
                                            marginRight: 10,
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Text style={{ fontWeight: '600' }}>CANCEL</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={submitUpdate}
                                        style={{
                                            flex: 1,
                                            padding: 12,
                                            borderRadius: 6,
                                            backgroundColor: Colorcodes.Orange,
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Text style={{ color: Colorcodes.White, fontWeight: '600' }}>
                                            🔒 UPDATE TOKEN
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                            </View>
                        )}
                    </View>
                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colorcodes.White },
    card: {
        backgroundColor: Colorcodes.White,
        padding: 14,
        marginBottom: 10,
        borderRadius: 10,
        elevation: 2,
        flex: 1,
        marginHorizontal: 6,
    },
    row: { marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    label: { fontWeight: 'bold' },
    emergencyCard: {
        borderWidth: 1.5,
        borderColor: Colorcodes.Red,
        backgroundColor: Colorcodes.EmergancylightRed,
    },
    statusText: {
        marginTop: 4,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backText: { color: Colorcodes.Black, margin: 12 },
    filterHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 12,
        marginTop: 8,
    },
    filterLabel: {
        fontSize: 14,
        color: Colorcodes.PlaceHolderColor,
        marginRight: 6,
    },
    filterValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colorcodes.Black,
    },

});

