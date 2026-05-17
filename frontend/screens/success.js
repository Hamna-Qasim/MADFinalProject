// ─────────────────────────────────────────────────────────────
//  UrbanThread — success.js
//  Path: frontend/screens/success.js
//  Shown after a successful checkout
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// ─── Theme ────────────────────────────────────────────────────
const DARK   = '#1A1A1A';
const CREAM  = '#F5F0EB';
const LIGHT  = '#F8F6F3';
const MUTED  = '#BBBAB5';
const BORDER = '#EAE6E0';

// ─────────────────────────────────────────────────────────────
export default function Success({ navigation }) {
  const scaleAnim   = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim   = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.sequence([
      // Icon pops in
      Animated.spring(scaleAnim, {
        toValue: 1, tension: 60, friction: 7, useNativeDriver: true,
      }),
      // Text fades up
      Animated.parallel([
        Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(slideAnim,   { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={LIGHT} />

      <View style={s.container}>

        {/* Animated checkmark */}
        <Animated.View style={[s.iconWrap, { transform: [{ scale: scaleAnim }] }]}>
          <Ionicons name="checkmark" size={52} color={CREAM} />
        </Animated.View>

        {/* Text block */}
        <Animated.View style={{ opacity: opacityAnim, transform: [{ translateY: slideAnim }] }}>
          <Text style={s.eyebrow}>ORDER CONFIRMED</Text>
          <Text style={s.title}>Thank You!</Text>
          <Text style={s.sub}>
            Your order has been placed successfully.{'\n'}
            We'll get it ready for you soon.
          </Text>
        </Animated.View>

        {/* Divider card */}
        <Animated.View style={[s.card, { opacity: opacityAnim }]}>
          <View style={s.cardRow}>
            <Ionicons name="bag-check-outline" size={20} color={DARK} />
            <Text style={s.cardTxt}>Your items are being processed</Text>
          </View>
          <View style={s.cardDivider} />
          <View style={s.cardRow}>
            <Ionicons name="time-outline" size={20} color={DARK} />
            <Text style={s.cardTxt}>Estimated delivery: 3–5 business days</Text>
          </View>
        </Animated.View>

        {/* Actions */}
        <Animated.View style={[s.btnGroup, { opacity: opacityAnim }]}>
          <TouchableOpacity
            style={s.primaryBtn}
            onPress={() => navigation.navigate('MainTabs')}
            activeOpacity={0.85}
          >
            <Text style={s.primaryTxt}>CONTINUE SHOPPING</Text>
            <Ionicons name="arrow-forward" size={16} color={CREAM} />
          </TouchableOpacity>

          <TouchableOpacity
            style={s.secondaryBtn}
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.85}
          >
            <Text style={s.secondaryTxt}>VIEW SETTINGS</Text>
          </TouchableOpacity>
        </Animated.View>

      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: LIGHT },

  container: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 28, gap: 24,
  },

  iconWrap: {
    width: 110, height: 110, borderRadius: 35,
    backgroundColor: DARK, justifyContent: 'center', alignItems: 'center',
    shadowColor: DARK, shadowOpacity: 0.2,
    shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },

  eyebrow: {
    textAlign: 'center', fontSize: 11, fontWeight: '800',
    color: MUTED, letterSpacing: 3, marginBottom: 8,
  },
  title: {
    textAlign: 'center', fontSize: 42, fontWeight: '900',
    color: DARK, letterSpacing: -0.5,
  },
  sub: {
    textAlign: 'center', fontSize: 14, color: MUTED,
    lineHeight: 22, marginTop: 8,
  },

  card: {
    width: '100%', backgroundColor: CREAM,
    borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: BORDER,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTxt: { fontSize: 13, color: DARK, fontWeight: '600', flex: 1 },
  cardDivider: { height: 1, backgroundColor: BORDER, marginVertical: 14 },

  btnGroup: { width: '100%', gap: 12 },

  primaryBtn: {
    backgroundColor: DARK, borderRadius: 16,
    paddingVertical: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  primaryTxt: { color: CREAM, fontWeight: '800', fontSize: 13, letterSpacing: 1.5 },

  secondaryBtn: {
    backgroundColor: CREAM, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center',
    borderWidth: 1.5, borderColor: BORDER,
  },
  secondaryTxt: { color: DARK, fontWeight: '700', fontSize: 13, letterSpacing: 1 },
});