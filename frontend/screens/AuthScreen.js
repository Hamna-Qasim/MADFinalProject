// ─────────────────────────────────────────────────────────────
//  UrbanThread — AuthScreen.js
//  Fix 1: import auth from firebaseConfig (not App.js)
//  Fix 2: Removed all navigation.replace() calls — let
//          onAuthStateChanged in App.js handle routing automatically.
//          This prevents "no screen named X" errors caused by the
//          navigator not yet being in the correct branch when replace() fires.
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Animated, ImageBackground, KeyboardAvoidingView, Platform,
  ScrollView, StatusBar, ActivityIndicator, Alert, Dimensions,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

// ── Import auth from firebaseConfig, NOT from App.js ──
// This is the fix for: "Require cycle: App.js → AuthScreen.js → App.js"
import { auth } from '../../firebaseConfig';

// ── Constants ─────────────────────────────────────────────────
const ADMIN_EMAIL = 'admin@gmail.com';
const SESSION_KEY = '@urbanthread_session';
const USER_KEY    = '@urbanthread_user';
const { width }   = Dimensions.get('window');

// ─────────────────────────────────────────────────────────────
export default function AuthScreen({ navigation }) {

  const [activeTab,       setActiveTab]       = useState('login');
  const [name,            setName]            = useState('');
  const [email,           setEmail]           = useState('');
  const [password,        setPassword]        = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword,    setShowPassword]    = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [focusedField,    setFocusedField]    = useState(null);

  const cardOpacity  = useRef(new Animated.Value(0)).current;
  const cardSlide    = useRef(new Animated.Value(50)).current;
  const formOpacity  = useRef(new Animated.Value(1)).current;
  const tabIndicator = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.timing(cardSlide,   { toValue: 0, duration: 550, useNativeDriver: true }),
    ]).start();
  }, []);

  // ── Tab switch ────────────────────────────────────────────
  const switchTab = (tab) => {
    Animated.timing(formOpacity, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      setActiveTab(tab);
      setName(''); setEmail(''); setPassword('');
      setConfirmPassword(''); setShowPassword(false); setShowConfirm(false);
      Animated.parallel([
        Animated.timing(tabIndicator, {
          toValue: tab === 'login' ? 0 : 1,
          duration: 220,
          useNativeDriver: false,
        }),
        Animated.timing(formOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
    });
  };

  const indicatorLeft = tabIndicator.interpolate({
    inputRange: [0, 1], outputRange: ['2%', '50%'],
  });

  const getRole = (e) =>
    e.trim().toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user';

  // ── Login ─────────────────────────────────────────────────
  // FIX: Removed navigation.replace() — onAuthStateChanged in App.js
  //      detects the signed-in user, reads the role from SESSION_KEY,
  //      and automatically renders the correct navigator branch.
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const role = getRole(email);

      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({
        uid:       credential.user.uid,
        email:     credential.user.email,
        role,
        loginTime: new Date().toISOString(),
      }));

      // ✅ No navigation.replace() needed here.
      // Firebase fires onAuthStateChanged → App.js reads SESSION_KEY
      // → sets userRole → React re-renders the correct stack branch.

    } catch (error) {
      Alert.alert('Login Failed', friendlyError(error.code));
    } finally {
      setLoading(false);
    }
  };

  // ── Signup ────────────────────────────────────────────────
  // FIX: Same as above — removed navigation.replace().
  const handleSignup = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Missing Fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const role = getRole(email);

      const userData = {
        uid:        credential.user.uid,
        name:       name.trim(),
        email:      credential.user.email,
        role,
        signupTime: new Date().toISOString(),
      };

      await AsyncStorage.setItem(USER_KEY,    JSON.stringify(userData));
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({
        ...userData, loginTime: new Date().toISOString(),
      }));

      // ✅ No navigation.replace() needed here either.

    } catch (error) {
      Alert.alert('Signup Failed', friendlyError(error.code));
    } finally {
      setLoading(false);
    }
  };

  // ── Quick Admin Login ─────────────────────────────────────
  // FIX: Removed navigation.replace('AdminHome').
  //      The navigator won't have AdminHome registered yet at this point
  //      because userRole hasn't updated. Let onAuthStateChanged handle it.
  const handleQuickAdminLogin = async () => {
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        'admin@gmail.com',
        'admin123',       // ← change to your actual admin password
      );
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({
        uid:       credential.user.uid,
        email:     credential.user.email,
        role:      'admin',
        loginTime: new Date().toISOString(),
      }));

      // ✅ No navigation.replace('AdminHome') here.
      // onAuthStateChanged fires → App.js reads role='admin' from SESSION_KEY
      // → userRole becomes 'admin' → stack re-renders with AdminHome as root.

    } catch (e) {
      Alert.alert('Quick Login Failed', friendlyError(e.code));
    } finally {
      setLoading(false);
    }
  };

  const friendlyError = (code) => {
    const map = {
      'auth/user-not-found':        'No account found with this email.',
      'auth/wrong-password':        'Incorrect password. Try again.',
      'auth/invalid-credential':    'Incorrect email or password.',
      'auth/email-already-in-use':  'This email is already registered.',
      'auth/invalid-email':         'Please enter a valid email address.',
      'auth/too-many-requests':     'Too many attempts. Try again later.',
      'auth/network-request-failed':'Network error. Check your connection.',
    };
    return map[code] ?? 'Something went wrong. Please try again.';
  };

  // ─────────────────────────────────────────────────────────
  return (
    <ImageBackground
      source={require('../../assets/images/auth-bg.jpg')}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* Brand header */}
          <Animated.View
            style={[styles.header, { opacity: cardOpacity, transform: [{ translateY: cardSlide }] }]}
          >
            <View style={styles.logoMark}>
              <Text style={styles.logoLetters}>UT</Text>
            </View>
            <Text style={styles.brandName}>UrbanThread</Text>
            <Text style={styles.brandSub}>Your style, elevated.</Text>
          </Animated.View>

          {/* Auth card */}
          <Animated.View
            style={[styles.card, { opacity: cardOpacity, transform: [{ translateY: cardSlide }] }]}
          >
            {/* Tab switcher */}
            <View style={styles.tabBar}>
              <Animated.View style={[styles.tabIndicator, { left: indicatorLeft }]} />
              <TouchableOpacity style={styles.tabBtn} onPress={() => switchTab('login')}>
                <Text style={[styles.tabText, activeTab === 'login' && styles.tabTextActive]}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tabBtn} onPress={() => switchTab('signup')}>
                <Text style={[styles.tabText, activeTab === 'signup' && styles.tabTextActive]}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            <Animated.View style={{ opacity: formOpacity }}>

              {/* Name — signup only */}
              {activeTab === 'signup' && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Full Name</Text>
                  <View style={[styles.inputRow, focusedField === 'name' && styles.inputRowFocused]}>
                    <Ionicons name="person-outline" size={17} color={focusedField === 'name' ? '#1A1A1A' : '#BBBAB5'} style={styles.icon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Full name"
                      placeholderTextColor="#BBBAB5"
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                    />
                  </View>
                </View>
              )}

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <View style={[styles.inputRow, focusedField === 'email' && styles.inputRowFocused]}>
                  <Ionicons name="mail-outline" size={17} color={focusedField === 'email' ? '#1A1A1A' : '#BBBAB5'} style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="you@example.com"
                    placeholderTextColor="#BBBAB5"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Password</Text>
                  {activeTab === 'login' && (
                    <TouchableOpacity>
                      <Text style={styles.forgotText}>Forgot password?</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View style={[styles.inputRow, focusedField === 'password' && styles.inputRowFocused]}>
                  <Ionicons name="lock-closed-outline" size={17} color={focusedField === 'password' ? '#1A1A1A' : '#BBBAB5'} style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Min. 6 characters"
                    placeholderTextColor="#BBBAB5"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(p => !p)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={17} color="#BBBAB5" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm password — signup only */}
              {activeTab === 'signup' && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Confirm Password</Text>
                  <View style={[styles.inputRow, focusedField === 'confirm' && styles.inputRowFocused]}>
                    <Ionicons name="lock-closed-outline" size={17} color={focusedField === 'confirm' ? '#1A1A1A' : '#BBBAB5'} style={styles.icon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Re-enter password"
                      placeholderTextColor="#BBBAB5"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirm}
                      onFocus={() => setFocusedField('confirm')}
                      onBlur={() => setFocusedField(null)}
                    />
                    <TouchableOpacity onPress={() => setShowConfirm(p => !p)} style={styles.eyeBtn}>
                      <Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={17} color="#BBBAB5" />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Role hint */}
              <View style={styles.roleHint}>
                <Ionicons name="information-circle-outline" size={13} color="#BBBAB5" />
                <Text style={styles.roleHintText}>admin@gmail.com enables Admin Mode</Text>
              </View>

              {/* Quick admin login */}
              <TouchableOpacity
                style={styles.adminQuickBtn}
                activeOpacity={0.8}
                onPress={handleQuickAdminLogin}
                disabled={loading}
              >
                <Ionicons name="shield-checkmark-outline" size={14} color="#F5F0EB" />
                <Text style={styles.adminQuickTxt}>Quick Admin Login</Text>
              </TouchableOpacity>

              {/* Submit */}
              <TouchableOpacity
                style={[styles.submitBtn, loading && { opacity: 0.65 }]}
                onPress={activeTab === 'login' ? handleLogin : handleSignup}
                activeOpacity={0.85}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#F5F0EB" size="small" />
                ) : (
                  <View style={styles.submitInner}>
                    <Text style={styles.submitText}>
                      {activeTab === 'login' ? 'Sign In' : 'Create Account'}
                    </Text>
                    <Ionicons name="arrow-forward" size={17} color="#F5F0EB" />
                  </View>
                )}
              </TouchableOpacity>

              {/* Switch tab */}
              <View style={styles.switchRow}>
                <Text style={styles.switchText}>
                  {activeTab === 'login' ? "Don't have an account?  " : 'Already have an account?  '}
                </Text>
                <TouchableOpacity onPress={() => switchTab(activeTab === 'login' ? 'signup' : 'login')}>
                  <Text style={styles.switchLink}>
                    {activeTab === 'login' ? 'Sign Up' : 'Sign In'}
                  </Text>
                </TouchableOpacity>
              </View>

            </Animated.View>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  bg:      { flex: 1, width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.52)' },
  kav:     { flex: 1 },
  scroll:  { flexGrow: 1, justifyContent: 'flex-end', paddingBottom: 32 },

  header:      { alignItems: 'center', paddingTop: 70, paddingBottom: 28 },
  logoMark:    { width: 64, height: 64, borderRadius: 18, backgroundColor: '#F5F0EB', alignItems: 'center', justifyContent: 'center', marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 6 }, shadowRadius: 12, elevation: 8 },
  logoLetters: { fontSize: 22, fontWeight: '900', color: '#1A1A1A', letterSpacing: 2 },
  brandName:   { fontSize: 28, fontWeight: '700', color: '#F5F0EB', letterSpacing: 1 },
  brandSub:    { fontSize: 13, color: 'rgba(245,240,235,0.55)', marginTop: 5, fontStyle: 'italic', letterSpacing: 1 },

  card: { marginHorizontal: 16, backgroundColor: '#FFFFFF', borderRadius: 26, padding: 22, shadowColor: '#000', shadowOpacity: 0.18, shadowOffset: { width: 0, height: 10 }, shadowRadius: 22, elevation: 10 },

  tabBar:       { flexDirection: 'row', backgroundColor: '#F3F0EC', borderRadius: 50, padding: 4, marginBottom: 22, position: 'relative' },
  tabIndicator: { position: 'absolute', top: 4, bottom: 4, width: '48%', backgroundColor: '#1A1A1A', borderRadius: 50 },
  tabBtn:       { flex: 1, paddingVertical: 10, alignItems: 'center', zIndex: 1 },
  tabText:      { fontSize: 14, fontWeight: '500', color: '#999' },
  tabTextActive:{ fontWeight: '700', color: '#F5F0EB' },

  fieldGroup:       { marginBottom: 14 },
  label:            { fontSize: 12, fontWeight: '600', color: '#555', letterSpacing: 0.4, marginBottom: 7, textTransform: 'uppercase' },
  labelRow:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  forgotText:       { fontSize: 12, color: '#999', textDecorationLine: 'underline' },
  inputRow:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F6F3', borderRadius: 13, borderWidth: 1.5, borderColor: '#EAE6E0', paddingHorizontal: 13, height: 50 },
  inputRowFocused:  { borderColor: '#1A1A1A', backgroundColor: '#fff' },
  icon:             { marginRight: 9 },
  input:            { flex: 1, fontSize: 14, color: '#1A1A1A', paddingVertical: 0 },
  eyeBtn:           { padding: 4 },

  roleHint:     { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 16, marginTop: 2 },
  roleHintText: { fontSize: 11, color: '#BBBAB5', flexShrink: 1 },

  submitBtn:   { backgroundColor: '#1A1A1A', borderRadius: 50, paddingVertical: 15, alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.18, shadowOffset: { width: 0, height: 5 }, shadowRadius: 12, elevation: 5 },
  submitInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  submitText:  { color: '#F5F0EB', fontSize: 15, fontWeight: '700', letterSpacing: 0.4 },

  switchRow:  { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  switchText: { fontSize: 13, color: '#999' },
  switchLink: { fontSize: 13, fontWeight: '700', color: '#1A1A1A', textDecorationLine: 'underline' },

  adminQuickBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#1A1A1A', borderRadius: 50, paddingVertical: 11, marginBottom: 14, opacity: 0.75 },
  adminQuickTxt: { color: '#F5F0EB', fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
});