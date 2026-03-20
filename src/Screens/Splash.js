import React, { useEffect } from "react";
import { View, Image, StyleSheet } from "react-native";
import ImagePaths from "../Helper/ImagePaths";
import ColorCodes from "../Helper/ColorCodes.json";
import AsyncStorage from '@react-native-async-storage/async-storage';
const Splash = ({ navigation }) => {
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            setTimeout(() => {
                // checkToken();
                navigation.replace('DoctorDashboard');
            }, 2000);
        });
        return () => unsubscribe;
    }, []);
    // const checkToken = async () => {
    //     let token = await AsyncStorage.getItem('token');
    //     const role = await AsyncStorage.getItem('role');
    //     console.log('Token =>', token);
    //     console.log('Role =>', role);

    //     if (token) {
    //         navigation.replace('Home');
    //     } else {
    //         navigation.replace('Login');
    //     }
    // }
    const checkToken = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const role = await AsyncStorage.getItem('role');
            const user = await AsyncStorage.getItem('user');
            console.log('Token =>', token);
            console.log('Role =>', role);
            console.log('User =>', user);

            if (token && role) {
                if (role === 'admin') {
                    navigation.replace('AdminHome');
                }
                else if (role === 'doctor') {
                    navigation.replace('Home');
                }
                else {
                    navigation.replace('Login');
                }
            } else {
                navigation.replace('Login');
            }
        } catch (error) {
            console.log('CheckToken Error =>', error);
            navigation.replace('Login');
        }
    };
    return (
        <View style={styles.container}>
            <Image source={ImagePaths.AppLogo} style={styles.imgSty} />
        </View>
    )
};

export default Splash;
const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: ColorCodes.White },
    imgSty: { width: 200, height: 200, marginBottom: 20 }
});