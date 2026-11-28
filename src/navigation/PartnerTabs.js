import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import PartnerDashboardScreen from '../screens/partner/PartnerDashboardScreen';
import ManageDealsScreen from '../screens/partner/ManageDealsScreen';
import IncomingOrdersScreen from '../screens/partner/IncomingOrdersScreen';
import ReportsScreen from '../screens/partner/ReportsScreen';
import PartnerProfileScreen from '../screens/partner/PartnerProfileScreen';
import { colors } from '../constants/theme';

const Tab = createBottomTabNavigator();

const icons = {
  Dashboard: 'home-outline',
  Deals: 'pricetag-outline',
  Orders: 'bag-handle-outline',
  Reports: 'bar-chart-outline',
  Profile: 'person-outline',
};

export default function PartnerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={PartnerDashboardScreen} />
      <Tab.Screen name="Deals" component={ManageDealsScreen} />
      <Tab.Screen name="Orders" component={IncomingOrdersScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Profile" component={PartnerProfileScreen} />
    </Tab.Navigator>
  );
}
