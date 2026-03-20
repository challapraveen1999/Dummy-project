import React from 'react';
import { View, StatusBar } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import Home from './Home';
import Splash from './Splash';
import Login from './Login';
// import TokenScreen from './TokensScreen';
// import AdminHome from './AdminHome';
// import ReportListScreen from './ReportListScreen';
// import Bottomstyle from './Bottomstyle';
// import DoctorDetails from './DoctorDetails';
// import DoctorListScreen from './DoctorListScreen';
// import AddDoctor from './AddDoctor';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Profile from './Profile';
// import DeviceList from './DeviceList';
import DoctorDashboard from './DoctorDashboard';

const Stack = createNativeStackNavigator();

const StackNavigator = () => {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }} >
        <Stack.Screen name="Splash" component={Splash} />
        {/* <Stack.Screen name="Home" component={Home} /> */}
        <Stack.Screen name="Login" component={Login} />
        {/* <Stack.Screen name="TokenScreen" component={TokenScreen} /> */}
        {/* <Stack.Screen name="AdminHome" component={AdminHome} /> */}
        {/* <Stack.Screen name="ReportListScreen" component={ReportListScreen} /> */}
        {/* <Stack.Screen name="Bottomstyle" component={Bottomstyle} /> */}
        {/* <Stack.Screen name="DoctorDetails" component={DoctorDetails} /> */}
        {/* <Stack.Screen name="DoctorListScreen" component={DoctorListScreen} /> */}
        {/* <Stack.Screen name="AddDoctor" component={AddDoctor} /> */}
        <Stack.Screen name="Profile" component={Profile} />
        {/* <Stack.Screen name="DeviceList" component={DeviceList} /> */}
        <Stack.Screen name="DoctorDashboard" component={DoctorDashboard} />
      </Stack.Navigator>
    </View>
  );
};

export default StackNavigator;
