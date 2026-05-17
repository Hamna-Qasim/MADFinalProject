// frontend/screens/CategoryDetailScreen.js

import React from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar,
} from "react-native";

// ── UrbanThread palette ──
const DARK   = "#1A1A1A";
const CREAM  = "#F5F0EB";
const LIGHT  = "#F8F6F3";
const MUTED  = "#BBBAB5";
const BORDER = "#EAE6E0";

const CategoryDetailScreen = ({ route, navigation }) => {
  const { category } = route.params;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={CREAM} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {category.parentCategory.toUpperCase()}
        </Text>

        <View style={{ width: 40 }} />
      </View>

      {/* ── CONTENT ── */}
      <View style={styles.content}>
        <Text style={styles.eyebrow}>COLLECTION</Text>

        <Text style={styles.mainTitle}>{category.subCategory}</Text>

        <View style={styles.breadcrumbRow}>
          <Text style={styles.breadcrumbParent}>{category.parentCategory}</Text>
          <Text style={styles.breadcrumbSep}> / </Text>
          <Text style={styles.breadcrumbSub}>{category.subCategory}</Text>
        </View>

        {/* ── Navigate with correct param names ── */}
        <TouchableOpacity
          style={styles.shopBtn}
          activeOpacity={0.85}
          onPress={() =>
            navigation.navigate("ProductListing", {
              category:    category.parentCategory,
              subCategory: category.subCategory,
            })
          }
        >
          <Text style={styles.shopBtnText}>VIEW PRODUCTS</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CategoryDetailScreen;

// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: LIGHT },

  // ── Header ──
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: CREAM, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: BORDER },
  backBtn: { width: 40, height: 40, backgroundColor: LIGHT, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: BORDER },
  backArrow: { fontSize: 18, fontWeight: "800", color: DARK },
  headerTitle: { fontSize: 13, fontWeight: "700", letterSpacing: 2, color: DARK },

  // ── Content ──
  content: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 28 },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 3, color: MUTED, marginBottom: 10 },
  mainTitle: { fontSize: 36, fontWeight: "900", color: DARK, letterSpacing: 1, textAlign: "center", marginBottom: 12 },

  breadcrumbRow: { flexDirection: "row", alignItems: "center", marginBottom: 40 },
  breadcrumbParent: { fontSize: 13, color: MUTED, fontWeight: "600", letterSpacing: 0.5 },
  breadcrumbSep: { fontSize: 13, color: BORDER, marginHorizontal: 4 },
  breadcrumbSub: { fontSize: 13, color: DARK, fontWeight: "700", letterSpacing: 0.5 },

  // ── Shop button ──
  shopBtn: { width: "100%", backgroundColor: DARK, borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  shopBtnText: { color: CREAM, fontWeight: "800", fontSize: 13, letterSpacing: 2 },
});
