import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import SettingsScreen from '../screens/SettingsScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import DealDetailScreen from '../screens/DealDetailScreen';
import ReservedScreen from '../screens/ReservedScreen';
import MainTabs from './MainTabs';
import PartnerTabs from './PartnerTabs';
import PartnerLoginScreen from '../screens/partner/PartnerLoginScreen';
import PartnerRegisterScreen from '../screens/partner/PartnerRegisterScreen';
import AddDealScreen from '../screens/partner/AddDealScreen';
import OrderDetailsScreen from '../screens/partner/OrderDetailsScreen';
import ScanCodeScreen from '../screens/partner/ScanCodeScreen';
import PickupVerificationScreen from '../screens/partner/PickupVerificationScreen';
import { colors } from '../constants/theme';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="DealDetail" component={DealDetailScreen} />
        <Stack.Screen name="Reserved" component={ReservedScreen} options={{ gestureEnabled: false }} />

        {/* restaurant partner side */}
        <Stack.Screen name="PartnerLogin" component={PartnerLoginScreen} />
        <Stack.Screen name="PartnerRegister" component={PartnerRegisterScreen} />
        <Stack.Screen name="PartnerMain" component={PartnerTabs} />
        <Stack.Screen name="AddDeal" component={AddDealScreen} />
        <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
        <Stack.Screen name="ScanCode" component={ScanCodeScreen} />
        <Stack.Screen name="PickupVerification" component={PickupVerificationScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
