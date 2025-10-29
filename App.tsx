import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import OnBaording from './screens/onBoarding';
import Home from "./screens/Home"



const Stack = createStackNavigator();

export default function App() {
  return (


       <NavigationContainer >
        <Stack.Navigator screenOptions={{ headerShown: false, }}  >
  
          <Stack.Screen name="OnBaording" component={OnBaording} />
          <Stack.Screen name="Home" component={Home} />
        </Stack.Navigator>
      </NavigationContainer>
  
  );
}

