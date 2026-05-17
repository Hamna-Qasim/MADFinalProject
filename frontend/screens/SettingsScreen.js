// ─────────────────────────────────────────────────────────────
//  UrbanThread — SettingsScreen.js
//  Path: frontend/screens/SettingsScreen.js
//  Fix: was using { darkMode, toggleTheme } from ThemeContext —
//       correct API is { colors, isDark, toggleTheme } via useTheme()
// ─────────────────────────────────────────────────────────────

import React from "react";
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, StatusBar, Switch, Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";
import { auth } from "../../firebaseConfig";
import { useTheme } from "../context/ThemeContext";

// ─────────────────────────────────────────────────────────────
const SettingsScreen = ({ navigation }) => {
  const { colors, isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    Alert.alert("SIGN OUT", "Are you sure you want to sign out?", [
      { text: "CANCEL", style: "cancel" },
      {
        text: "SIGN OUT",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut(auth);
            // onAuthStateChanged in App.js handles navigation automatically
          } catch (error) {
            Alert.alert("Error", "Sign out failed. Please try again.");
            console.log(error);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.bg}
      />

      {/* ── HEADER ── */}
      <View style={[styles.header, { backgroundColor: colors.header, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerEyebrow, { color: colors.subText }]}>URBAN THREAD</Text>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
        </View>

        <View style={{ width: 42 }} />
      </View>

      <View style={[styles.hairline, { backgroundColor: colors.border }]} />

      {/* ── CONTENT ── */}
      <View style={styles.content}>

        <Text style={[styles.sectionLabel, { color: colors.subText }]}>PREFERENCES</Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: colors.cream, borderColor: colors.border }]}>
                <Ionicons
                  name={isDark ? "moon" : "sunny-outline"}
                  size={18}
                  color={colors.text}
                />
              </View>
              <View>
                <Text style={[styles.rowTitle, { color: colors.text }]}>Dark Mode</Text>
                <Text style={[styles.rowSub, { color: colors.subText }]}>{isDark ? "On" : "Off"}</Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.text }}
              thumbColor={colors.cream}
              ios_backgroundColor={colors.border}
            />
          </View>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.subText, marginTop: 28 }]}>ACCOUNT</Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.logoutRow} onPress={handleLogout} activeOpacity={0.75}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: colors.dangerBg, borderColor: colors.dangerBg }]}>
                <Ionicons name="log-out-outline" size={18} color={colors.danger} />
              </View>
              <Text style={[styles.logoutText, { color: colors.danger }]}>Sign Out</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.subText} />
          </TouchableOpacity>
        </View>

      </View>

      <Text style={[styles.footer, { color: colors.subText }]}>UrbanThread · Version 1.0.0</Text>
    </SafeAreaView>
  );
};

export default SettingsScreen;

// ─── Styles (layout only — colors applied inline via theme) ───
const styles = StyleSheet.create({
  container:     { flex: 1 },
  header:        { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, borderBottomWidth: 1 },
  backBtn:       { width: 42, height: 42, borderRadius: 21, borderWidth: 1, justifyContent: "center", alignItems: "center" },
  headerCenter:  { alignItems: "center" },
  headerEyebrow: { fontSize: 9, fontWeight: "800", letterSpacing: 3, textTransform: "uppercase" },
  headerTitle:   { fontSize: 20, fontWeight: "700", letterSpacing: 0.3, marginTop: 1 },
  hairline:      { height: 1 },
  content:       { flex: 1, paddingHorizontal: 20, paddingTop: 28 },
  sectionLabel:  { fontSize: 10, fontWeight: "800", letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 10, marginLeft: 2 },
  card:          { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  row:           { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 16 },
  rowLeft:       { flexDirection: "row", alignItems: "center", gap: 14 },
  iconWrap:      { width: 36, height: 36, borderRadius: 10, borderWidth: 1, justifyContent: "center", alignItems: "center" },
  rowTitle:      { fontSize: 15, fontWeight: "600", letterSpacing: 0.2 },
  rowSub:        { fontSize: 12, marginTop: 1, letterSpacing: 0.3 },
  logoutRow:     { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 16 },
  logoutText:    { fontSize: 15, fontWeight: "600", letterSpacing: 0.2 },
  footer:        { textAlign: "center", fontSize: 11, letterSpacing: 1, paddingBottom: 24 },
});