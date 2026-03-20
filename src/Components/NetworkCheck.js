import React, { useEffect, useState } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, Image, BackHandler } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import ColorCodes from '../Helper/ColorCodes.json';
import FontFamily from '../Helper/FontFamily.json';
import ImagePaths from '../Helper/ImagePaths';
const NetworkCheck = () => {
    const [isConnected, setIsConnected] = useState(true);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        // Subscribe to network state updates
        const unsubscribe = NetInfo.addEventListener(state => {
            if (!state.isConnected) {
                setIsConnected(false);
                setShowModal(true); // Show popup when offline
            } else {
                setIsConnected(true);
                setShowModal(false); // Hide popup when online
            }
        });

        // Unsubscribe on component unmount
        return () => {
            unsubscribe();
        };
    }, []);
    const CloseMethod = () => {
        setShowModal(false);
        BackHandler.exitApp()
    }
    return (
        <Modal
            visible={showModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowModal(false)} // Close the modal
        >
            <View style={styles.modalContainer}>
                <View style={styles.popup}>
                    <View style={styles.imgView}>
                        {/* <Image style={styles.imgSty} source={ImagePaths.SplashLogoBlue} /> */}
                    </View>
                    <MaterialCommunityIcons style={{ marginVertical: 10 }} name={'access-point-network-off'} color={ColorCodes.Red} size={80} />
                    <Text style={styles.popupText}>No Internet Connection</Text>
                    <TouchableOpacity onPress={() => CloseMethod()} activeOpacity={0.8} style={styles.btuLogin}>
                        <Text style={styles.txtLogin}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', },
    popup: { width: 300, padding: 20, backgroundColor: 'white', borderRadius: 10, alignItems: 'center', },
    popupText: { fontSize: 18, color: ColorCodes.Black, marginBottom: 10, textAlign: 'center', },
    btuLogin: { backgroundColor: ColorCodes.Blue, alignSelf: 'flex-end', paddingHorizontal: 30, paddingVertical: 8, borderRadius: 20, elevation: 1, marginVertical: 8 },
    txtLogin: { fontSize: 12, color: ColorCodes.White },
    imgView: { alignSelf: 'flex-start' },
    imgSty: { height: 36, width: 66 },
});

export default NetworkCheck;
