import React, { useState, useEffect } from 'react';
import { View, Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import ColorCodes from '../Helper/ColorCodes.json';
import ImagePaths from '../Helper/ImagePaths';
import FontFamily from '../Helper/FontFamily.json';
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import AsyncStorage from '@react-native-async-storage/async-storage';
import APIHelper from '../Helper/APIHelper';
import ApiPaths from '../Helper/ApiPaths.json';
// import { requestPermission, checkPermission } from '../Components/PermissionsCheck';

import axios from 'axios';
const w = Dimensions.get('window').width;
const h = Dimensions.get('window').height;

const Login = ({ navigation }) => {
  const [emailSign, setEmailSign] = useState("");
  const [passwordSign, setPasswordSign] = useState("");
  const [showPasswordSign, setShowPasswordSign] = useState(false);
  const [errMailSignField, setErrMailSignField] = useState('');
  const [errPasswordSignField, setErrPasswordSignField] = useState('');
  const [loader, setLoader] = useState(false);
  const [errApi, setErrApi] = useState('');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
  // useEffect(() => {
  //   isCAMERA();
  // }, []);
  // const isCAMERA = async () => await requestPermission('CAMERA');
  const validateEmailSign = () => {
    if (!emailSign) {
      setErrMailSignField('Please enter a valid email address.');
    } else if (!emailRegex.test(emailSign)) {
      setErrMailSignField('Invalid confirm password.');
    } else {
      setErrMailSignField('');
      return true
    }
  };
  const validatePasswordSign = () => {
    if (!passwordSign) {
      setErrPasswordSignField('Please enter password.');
    } else {
      setErrPasswordSignField('');
      return true
    }
  };
  const validateDetails = () => {
    if (validateEmailSign() && validatePasswordSign()) {
      console.log('LOGIN DIJDKJHDKDJKD');

      setLoader(true);
      SubmitLogin();
    }
  }
  const SubmitLogin = async () => {
    setLoader(true);

    let Request = {
      "email": emailSign,
      "password": passwordSign
    }
    let headers = {
      "Content-Type": "application/json",
      "access-control-allow-origin": "https://tokenapp.ratnamstaging.in"

    }
    console.log('Request', Request);

    try {
      const response = await axios.post(`https://token-saas-user-service-dev-api.ratnamstaging.in/api/users/login`, Request, { headers });
      console.log('responselogin', response.data);

      if (response.data.success === true) {
        const token = response.data.data.token;
        const user = response.data.data.user;

        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('user', JSON.stringify(user));
        await AsyncStorage.setItem('role', user.role);
        console.log('Going to Home screen Token:', token);

        if (user.role === 'doctor') {
          navigation.replace('Home', { role: user.role });
        } else if (user.role === 'admin') {
          navigation.replace('AdminHome', { role: user.role });
        } else {
          setErrApi('Unknown role');
        }
      } else {
        setErrApi('Login failed');
      }
      //   navigation.replace('Home');
      // } else {
      //   setErrApi('Login failed');
      // }

    } catch (err) {
      console.log('err', err);

      setLoader(false)
      // setErrApi(err.response.data.message);
      if (err.response?.data?.message) {
        setErrApi(err.response.data.message);
      } else {
        setErrApi('Something went wrong');
      }
    } finally {
      setLoader(false);
    }
  }

  return (
    <View style={styles.mainView}>
      <Text style={{ fontSize: 15, color: ColorCodes.Black, fontFamily: FontFamily.MulishExtraBold, fontWeight: 'bold', paddingTop: 15, textAlign: 'center' }}>Log In</Text>
      <View style={styles.HeaderView}>
        <Image style={{ height: 120, width: 120, borderRadius: 15 }} source={ImagePaths.AppLogo} />
      </View>
      <>
        <View style={styles.inputContainer}>
          <Text style={styles.HeaderInput}>Email Id*</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              autoCapitalize='none'
              style={styles.input}
              placeholder="Enter Your Email"
              placeholderTextColor={ColorCodes.PlaceHolderColor}
              keyboardType="email-address"
              value={emailSign}
              onBlur={() => validateEmailSign()}
              onChangeText={setEmailSign}
            />
          </View>
          {errMailSignField ? (
            <Text style={styles.errorTxt}>{errMailSignField}</Text>
          ) : (null)}
        </View>
        {/* Password */}
        <View style={[styles.inputContainer, { marginTop: 10 }]}>
          <Text style={styles.HeaderInput}>Password*</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              autoCapitalize='none'
              style={styles.input}
              placeholder="Enter Your Password"
              placeholderTextColor={ColorCodes.PlaceHolderColor}
              keyboardType='default'
              secureTextEntry={!showPasswordSign}
              value={passwordSign}
              onBlur={() => validatePasswordSign()}
              onChangeText={setPasswordSign}
            />
            <TouchableOpacity
              onPress={() => setShowPasswordSign(!showPasswordSign)}
              style={styles.eyeButton}
            >
              <FontAwesome name={showPasswordSign ? 'eye-slash' : 'eye'} color={ColorCodes.PlaceHolderColor} size={18} />
            </TouchableOpacity>
          </View>
          {errPasswordSignField ? (
            <Text style={styles.errorTxt}>{errPasswordSignField}</Text>
          ) : (null)}
        </View>
        {/* <Text style={styles.ForgotTxt}>Forgot Password ?</Text> */}
        {errApi ? (
          <Text style={[styles.errorTxt, { textAlign: 'center', fontSize: 16 }]}>{errApi}</Text>
        ) : (null)}
        {!loader ? (
          <TouchableOpacity onPress={() => validateDetails()} style={styles.authButton}>
            <Text style={styles.authText}>LOG IN</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.authButton}>
            <ActivityIndicator size={'small'} color={ColorCodes.White} />
          </View>
        )}



      </>
    </View>
  )
}
export default Login
const styles = StyleSheet.create({
  mainView: { flex: 1, backgroundColor: ColorCodes.White },
  HeaderView: { paddingVertical: 30, alignItems: 'center' },
  HeaderTxt: { fontSize: 36, color: ColorCodes.White, textAlign: 'center', fontFamily: FontFamily.PoppinsBold },
  HeaderContantTxt: { fontSize: 12, color: ColorCodes.White, fontFamily: FontFamily.PoppinsRegular, textAlign: 'center' },
  LoginTxt: { fontSize: 14, color: ColorCodes.Black, fontFamily: FontFamily.PoppinsRegular, marginTop: 10 },
  viewInput: { borderRadius: 10, alignItems: 'center', backgroundColor: ColorCodes.White, flexDirection: 'row' },
  txtErr: { fontSize: 10, color: ColorCodes.Red, paddingTop: 2, fontFamily: FontFamily.PoppinsRegular, marginLeft: 10 },
  StartBtu: { backgroundColor: ColorCodes.AppThemeColor, paddingVertical: 8, borderRadius: 20, marginTop: 20 },
  StartTxt: { fontSize: 16, color: ColorCodes.White, fontFamily: FontFamily.PoppinsMedium, paddingRight: 8, top: 1, textAlign: 'center' },
  HeaderInput: { fontSize: 13, color: ColorCodes.Black, fontFamily: FontFamily.MulishBold, paddingBottom: 4 },
  inputContainer: { marginHorizontal: 15, marginBottom: 12 },
  input: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 20, fontSize: 12, flex: 1, color: ColorCodes.Black },
  passwordContainer: { flexDirection: 'row', backgroundColor: ColorCodes.InputBG, borderRadius: 4, justifyContent: 'space-between', alignItems: 'center' },
  errorTxt: { fontSize: 10, color: ColorCodes.Red, marginLeft: 15 },
  eyeButton: { paddingHorizontal: 15 },
  authButton: { backgroundColor: ColorCodes.Blue, paddingVertical: 10, borderRadius: 40, alignItems: 'center', marginHorizontal: 15, marginTop: 10 },
  authText: { color: ColorCodes.White, fontSize: 16, fontFamily: FontFamily.GilroySemiBold, },
  ForgotTxt: { color: ColorCodes.PlaceHolderColor, fontFamily: FontFamily.MulishBold, alignSelf: 'flex-end', marginHorizontal: 15, marginBottom: 15 },
})