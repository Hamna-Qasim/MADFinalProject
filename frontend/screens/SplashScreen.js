// ─────────────────────────────────────────────────────────────
//  UrbanThread — SplashScreen.js
//  Shows logo + app name for 2.5s then navigates to Auth
//  Uses: StatusBar, setTimeout, Animated
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {

  const logoOpacity  = useRef(new Animated.Value(0)).current;
  const logoScale    = useRef(new Animated.Value(0.7)).current;
  const textOpacity  = useRef(new Animated.Value(0)).current;
  const textSlide    = useRef(new Animated.Value(24)).current;
  const tagOpacity   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale,   { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(textSlide,   { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
      Animated.timing(tagOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();

    // Auto-navigate after 2.5 seconds
    const timer = setTimeout(() => {
      navigation.replace('Auth');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />

      {/* Logo mark */}
      <Animated.View
        style={[
          styles.logoWrapper,
          { opacity: logoOpacity, transform: [{ scale: logoScale }] },
        ]}
      >
        <View style={styles.logoRing}>
          <View style={styles.logoBlock}>
            <Text style={styles.logoLetters}>UT</Text>
          </View>
        </View>
      </Animated.View>

      {/* App name */}
      <Animated.Text
        style={[
          styles.appName,
          { opacity: textOpacity, transform: [{ translateY: textSlide }] },
        ]}
      >
        Urban<Text style={styles.appNameBold}>Thread</Text>
      </Animated.Text>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: tagOpacity }]}>
        Your style, elevated.
      </Animated.Text>

      {/* Bottom strip */}
      <Animated.View style={[styles.bottomStrip, { opacity: tagOpacity }]}>
        <View style={styles.stripLine} />
        <Text style={styles.stripText}>EST. 2024</Text>
        <View style={styles.stripLine} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Logo
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1.5,
    borderColor: '#F5F0EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBlock: {
    width: 78,
    height: 78,
    borderRadius: 20,
    backgroundColor: '#F5F0EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetters: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1A1A1A',
    letterSpacing: 3,
  },

  // App name
  appName: {
    fontSize: 36,
    fontWeight: '300',
    color: '#F5F0EB',
    letterSpacing: 3,
    marginBottom: 10,
  },
  appNameBold: {
    fontWeight: '800',
  },

  // Tagline
  tagline: {
    fontSize: 13,
    color: '#666',
    letterSpacing: 3,
    marginBottom: 60,
  },

  // Bottom strip
  bottomStrip: {
    position: 'absolute',
    bottom: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stripLine: {
    width: 36,
    height: 1,
    backgroundColor: '#333',
  },
  stripText: {
    fontSize: 10,
    color: '#444',
    letterSpacing: 4,
    fontWeight: '600',
  },
});