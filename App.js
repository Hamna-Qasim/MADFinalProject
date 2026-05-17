// ─────────────────────────────────────────────────────────────
//  UrbanThread — App.js
//  Fix: role is now derived directly from Firebase email inside
//       onAuthStateChanged — no AsyncStorage race condition.
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet, Image } from 'react-native';

// ── Navigation ──
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// ── Firebase ──
import { auth } from './firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

// ── Storage ──
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Contexts ──
import { ThemeProvider } from './frontend/context/ThemeContext';
import { UserProvider }  from './frontend/context/UserContext';
import { CartProvider }  from './frontend/context/CartContext';

// ── Screens ──
import SplashScreen         from './frontend/screens/SplashScreen';
import AuthScreen           from './frontend/screens/AuthScreen';
import HomeScreen           from './frontend/screens/HomeScreen';
import AdminHomeScreen      from './frontend/screens/AdminHomeScreen';
import ProductListingScreen from './frontend/screens/ProductListingScreen';
import Cart                 from './frontend/screens/cart';
import Checkout             from './frontend/screens/checkout';
import Success              from './frontend/screens/success';
import SettingsScreen       from './frontend/screens/SettingsScreen';
import CategoriesScreen     from './frontend/screens/CategoriesScreen';
import CategoryDetailScreen from './frontend/screens/CategoryDetailScreen';

// ─────────────────────────────────────────────────────────────

const SESSION_KEY = '@urbanthread_session';
const ADMIN_EMAIL = 'admin@gmail.com';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ─────────────────────────────────────────────────────────────
//  Categories sub-stack
// ─────────────────────────────────────────────────────────────
function CategoriesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="CategoriesMain"
        component={CategoriesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CategoryDetail"
        component={CategoryDetailScreen}
        options={{ title: 'Category Details' }}
      />
    </Stack.Navigator>
  );
}

// ─────────────────────────────────────────────────────────────
//  Bottom tab navigator — regular users
// ─────────────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => {
          const iconSource =
            route.name === 'Home'
              ? require('./assets/home.png')
              : require('./assets/image.png');
          return (
            <Image
              source={iconSource}
              style={{ width: 24, height: 24, tintColor: focused ? '#1A1A1A' : '#BBBAB5' }}
              resizeMode="contain"
            />
          );
        },
        tabBarActiveTintColor:   '#1A1A1A',
        tabBarInactiveTintColor: '#BBBAB5',
        tabBarStyle: {
          height:          60,
          paddingBottom:   6,
          paddingTop:      6,
          backgroundColor: '#F5F0EB',
          borderTopColor:  '#EAE6E0',
        },
        tabBarLabelStyle: {
          fontSize:      12,
          fontWeight:    '600',
          letterSpacing: 0.5,
        },
      })}
    >
      <Tab.Screen name="Home"       component={HomeScreen} />
      <Tab.Screen name="Categories" component={CategoriesStack} />
    </Tab.Navigator>
  );
}

// ─────────────────────────────────────────────────────────────
//  ROOT APP
// ─────────────────────────────────────────────────────────────
export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user,         setUser]         = useState(null);
  const [userRole,     setUserRole]     = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        // ✅ Derive role directly from Firebase email — instant, no race condition.
        // AsyncStorage is NOT used for routing decisions.
        const role =
          currentUser.email?.toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user';
        setUserRole(role);

        // Still persist session for other screens that read it (e.g. AdminHomeScreen)
        try {
          const raw = await AsyncStorage.getItem(SESSION_KEY);
          if (!raw) {
            await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({
              uid:       currentUser.uid,
              email:     currentUser.email,
              role,
              loginTime: new Date().toISOString(),
            }));
          }
        } catch {}

      } else {
        setUserRole(null);
        // Clear session on sign-out
        try { await AsyncStorage.removeItem(SESSION_KEY); } catch {}
      }

      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#1A1A1A" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <UserProvider>
        <CartProvider>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>

              {!user ? (
                // ── Unauthenticated ──────────────────────────
                <>
                  <Stack.Screen
                    name="Splash"
                    component={SplashScreen}
                    options={{ gestureEnabled: false }}
                  />
                  <Stack.Screen
                    name="Auth"
                    component={AuthScreen}
                    options={{ animation: 'slide_from_bottom', gestureEnabled: false }}
                  />
                </>

              ) : userRole === 'admin' ? (
                // ── Admin ────────────────────────────────────
                <>
                  <Stack.Screen name="AdminHome"      component={AdminHomeScreen} />
                  <Stack.Screen
                    name="ProductListing"
                    component={ProductListingScreen}
                    initialParams={{ userEmail: user.email, adminEmail: ADMIN_EMAIL }}
                  />
                  <Stack.Screen name="Cart"     component={Cart} />
                  <Stack.Screen name="Checkout" component={Checkout} />
                  <Stack.Screen name="Success"  component={Success} />
                  <Stack.Screen name="Settings" component={SettingsScreen} />
                </>

              ) : (
                // ── Regular user ─────────────────────────────
                <>
                  <Stack.Screen name="MainTabs" component={MainTabs} />
                  <Stack.Screen
                    name="ProductListing"
                    component={ProductListingScreen}
                    initialParams={{ userEmail: user.email, adminEmail: ADMIN_EMAIL }}
                  />
                  <Stack.Screen name="Cart"     component={Cart} />
                  <Stack.Screen name="Checkout" component={Checkout} />
                  <Stack.Screen name="Success"  component={Success} />
                  <Stack.Screen name="Settings" component={SettingsScreen} />
                </>
              )}

            </Stack.Navigator>
          </NavigationContainer>
        </CartProvider>
      </UserProvider>
    </ThemeProvider>
  );
}

// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  loader: {
    flex:            1,
    backgroundColor: '#F5F0EB',
    alignItems:      'center',
    justifyContent:  'center',
  },
});