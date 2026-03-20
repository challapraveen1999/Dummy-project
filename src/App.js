import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import StackNavigator from './Screens/Navigators';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NetworkCheck from './Components/NetworkCheck';


const App = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <NetworkCheck />
        <StackNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
