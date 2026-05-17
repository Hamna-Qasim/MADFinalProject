// ─────────────────────────────────────────────────────────────
//  UrbanThread — AdminHomeScreen.js
//  Path: frontend/screens/AdminHomeScreen.js
//  Fix: uses useTheme() so screen responds to dark mode toggle
// ─────────────────────────────────────────────────────────────

import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ScrollView, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../../firebaseConfig';
import { signOut } from 'firebase/auth';
import { useTheme } from '../context/ThemeContext';

const SESSION_KEY = '@urbanthread_session';
const ADMIN_EMAIL = 'admin@gmail.com';

// ─────────────────────────────────────────────────────────────
export default function AdminHomeScreen({ navigation }) {
  const [adminEmail, setAdminEmail] = useState('');
  const { colors, isDark } = useTheme();

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) setAdminEmail(JSON.parse(raw).email ?? '');
      } catch {}
    };
    load();
  }, []);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out', style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.removeItem(SESSION_KEY);
            await signOut(auth);
          } catch {
            Alert.alert('Error', 'Could not log out. Try again.');
          }
        },
      },
    ]);
  };

  const TILES = [
    {
      icon: 'shirt-outline',
      label: 'PRODUCTS',
      sub: 'Manage inventory',
      onPress: () => navigation.navigate('ProductListing', {
        userEmail:  adminEmail || ADMIN_EMAIL,
        adminEmail: ADMIN_EMAIL,
      }),
    },
    {
      icon: 'cart-outline',
      label: 'ORDERS',
      sub: 'View all orders',
      onPress: () => Alert.alert('Coming Soon', 'Orders module coming soon.'),
    },
    {
      icon: 'stats-chart-outline',
      label: 'ANALYTICS',
      sub: 'Sales & reports',
      onPress: () => Alert.alert('Coming Soon', 'Analytics module coming soon.'),
    },
    {
      icon: 'settings-outline',
      label: 'SETTINGS',
      sub: 'App configuration',
      onPress: () => navigation.navigate('Settings'),
    },
  ];

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bg}
      />

      {/* ── Header ── */}
      <View style={[s.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[s.logo, { color: colors.text }]}>
            URBAN<Text style={s.logoThin}>THREAD</Text>
          </Text>
          <View style={[s.adminPill, { backgroundColor: colors.text }]}>
            <Text style={[s.adminPillTxt, { color: colors.bg }]}>ADMIN MODE</Text>
          </View>
        </View>
        <TouchableOpacity
          style={[s.logoutBtn, { backgroundColor: colors.bg, borderColor: colors.border }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Welcome banner ── */}
        <View style={[s.banner, { backgroundColor: isDark ? colors.card : '#1A1A1A', borderWidth: isDark ? 1 : 0, borderColor: colors.border }]}>
          <Text style={[s.bannerEye, { color: colors.subText }]}>WELCOME BACK</Text>
          <Text style={[s.bannerName, { color: colors.cream }]}>{adminEmail || 'Admin'}</Text>
          <Text style={[s.bannerSub, { color: colors.subText }]}>Manage your store from here.</Text>
        </View>

        {/* ── Quick action tiles ── */}
        <Text style={[s.sectionLabel, { color: colors.subText }]}>QUICK ACTIONS</Text>

        <View style={s.tileGrid}>
          {TILES.map((t) => (
            <TouchableOpacity
              key={t.label}
              style={[s.tile, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={t.onPress}
              activeOpacity={0.8}
            >
              <View style={[s.tileIcon, { backgroundColor: colors.bg, borderColor: colors.border }]}>
                <Ionicons name={t.icon} size={26} color={colors.text} />
              </View>
              <Text style={[s.tileLabel, { color: colors.text }]}>{t.label}</Text>
              <Text style={[s.tileSub, { color: colors.subText }]}>{t.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles (layout only — colors applied inline) ─────────────
const s = StyleSheet.create({
  safe:         { flex: 1 },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingVertical: 16, borderBottomWidth: 1 },
  logo:         { fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  logoThin:     { fontWeight: '300', letterSpacing: 3 },
  adminPill:    { borderRadius: 6, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, marginTop: 5 },
  adminPillTxt: { fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
  logoutBtn:    { width: 44, height: 44, borderRadius: 14, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  banner:       { margin: 18, borderRadius: 22, padding: 24 },
  bannerEye:    { fontSize: 10, fontWeight: '700', letterSpacing: 2.5, marginBottom: 6 },
  bannerName:   { fontSize: 26, fontWeight: '900', letterSpacing: 0.5 },
  bannerSub:    { fontSize: 13, marginTop: 6 },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 2.5, paddingHorizontal: 22, marginBottom: 14 },
  tileGrid:     { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 12 },
  tile:         { width: '47%', borderRadius: 20, padding: 20, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  tileIcon:     { width: 48, height: 48, borderRadius: 14, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  tileLabel:    { fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  tileSub:      { fontSize: 11, marginTop: 4 },
});