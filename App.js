import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaView } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';

// Import Screens
import LoginScreen from './screens/LoginScreen';
import GraphVisualizationScreen from './screens/GraphVisualizationScreen';
import DeviceManagementScreen from './screens/DeviceManagementScreen';
import RealTimeDashboard from './screens/RealTimeDashboard';
import NotificationsScreen from './screens/NotificationsScreen';
import UserProfileScreen from './screens/UserProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import DeviceConfigScreen from './screens/DeviceConfigScreen';
import BasicCryptoCharts10 from './screens/BasicCryptoCharts10';
import DashboardScreen from './screens/DashboardScreen';
import PowerGridUMLScreen from './screens/PowerGridUML';
import AIFaultDetection_1 from './screens/AIFaultDetection_1';
import Phasor_Diagram from './screens/Phasor_Diagram';
import Phasor_Display_Screen from './screens/Phasor_Display_Screen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen 
            name="AIFaultDetection_1" 
            component={AIFaultDetection_1}
            options={{ title: 'HV Fault Detection' }}
          />
          <Stack.Screen name="PowerGridUML" component={PowerGridUMLScreen} />
          <Stack.Screen name="Phasor_Display_Screen" component={Phasor_Display_Screen} />
          <Stack.Screen name="DeviceManagement" component={DeviceManagementScreen} />
          <Stack.Screen name="Phasor_Diagram" component={Phasor_Diagram} />
          <Stack.Screen name="RealTimeDashboard" component={RealTimeDashboard} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} />
          <Stack.Screen name="UserProfile" component={UserProfileScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="GraphVisualization" component={GraphVisualizationScreen} />
          <Stack.Screen name="DeviceConfig" component={DeviceConfigScreen} />
          <Stack.Screen name="BasicCryptoCharts10" component={BasicCryptoCharts10} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}
