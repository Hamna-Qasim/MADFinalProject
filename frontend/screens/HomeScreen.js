// frontend/screens/HomeScreen.js

import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Image,
  ImageBackground,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { CartContext } from "../context/CartContext";
import { UserContext } from "../context/UserContext";

// ── UrbanThread palette ──
const DARK   = "#1A1A1A";
const CREAM  = "#F5F0EB";
const LIGHT  = "#F8F6F3";
const MUTED  = "#BBBAB5";
const BORDER = "#EAE6E0";

// ─────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────

const MAIN_CATEGORIES = [
  {
    id: "1",
    name: "Women",
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c",
    subCategories: [
      { id: "w1", name: "Summer" },
      { id: "w2", name: "Winter" },
      { id: "w3", name: "Stitch" },
      { id: "w4", name: "Unstitch" },
    ],
  },
  {
    id: "2",
    name: "Men",
    image: "https://images.pexels.com/photos/30953649/pexels-photo-30953649.jpeg?cs=srgb&dl=pexels-niko-mondi-313367152-30953649.jpg&fm=jpg",
    subCategories: [
      { id: "m1", name: "Summer" },
      { id: "m2", name: "Winter" },
      { id: "m3", name: "Stitch" },
      { id: "m4", name: "Unstitch" },
    ],
  },
  {
    id: "3",
    name: "Fragrance",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601",
    subCategories: [
      { id: "f1", name: "Male" },
      { id: "f2", name: "Female" },
    ],
  },
  {
    id: "4",
    name: "Sale",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8",
    subCategories: [
      { id: "s1", name: "Discounted Products" },
    ],
  },
];

const FEATURED_PRODUCTS = [
  {
    id: "1",
    name: "Luxury Coat",
    price: "Rs 18,000",
    category: "Women",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b",
  },
  {
    id: "2",
    name: "Black Hoodie",
    price: "Rs 8,500",
    category: "Men",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f",
  },
  {
    id: "3",
    name: "Premium Perfume",
    price: "Rs 6,000",
    category: "Fragrance",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601",
  },
];

// ─────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────

const HomeScreen = ({ navigation }) => {
  const { cartCount } = useContext(CartContext);
  const { isAdmin } = useContext(UserContext);

  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState(null);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const session = await AsyncStorage.getItem("userSession");
        if (session) {
          const parsed = JSON.parse(session);
          setUserName(parsed.name || parsed.email?.split("@")[0] || "Shopper");
        }
      } catch {
        setUserName("Shopper");
      } finally {
        setTimeout(() => setLoading(false), 800);
      }
    };
    loadUserData();
  }, []);

  // ── Helpers ──
  const goToProductListing = (category, subCategory = null) => {
    navigation.navigate("ProductListing", { category, subCategory });
  };

  // ── Loading ──
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={DARK} />
        <Text style={styles.loadingText}>URBANTHREAD</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={CREAM} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>URBAN<Text style={styles.logoThin}>THREAD</Text></Text>
          {isAdmin && (
            <View style={styles.adminBadge}>
              <Text style={styles.adminText}>ADMIN MODE</Text>
            </View>
          )}
        </View>

        <View style={styles.headerIcons}>
          {/* Search — navigates to Categories tab which has browse/search */}
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate("Categories")}
          >
            <Text style={styles.iconText}>⌕</Text>
          </TouchableOpacity>

          {/* Cart */}
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate("Cart")}
          >
            <Text style={styles.iconText}>🛍</Text>
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── HERO ── */}
        <ImageBackground
          source={{ uri: "https://images.unsplash.com/photo-1496747611176-843222e1e57c" }}
          style={styles.hero}
          imageStyle={{ borderRadius: 28 }}
        >
          <View style={styles.overlay}>
            <Text style={styles.heroTag}>LUXURY COLLECTION 2026</Text>
            <Text style={styles.heroTitle}>Elevate{"\n"}Your Style</Text>
            <TouchableOpacity
              style={styles.heroBtn}
              activeOpacity={0.85}
              onPress={() => goToProductListing("Women")}
            >
              <Text style={styles.heroBtnText}>EXPLORE COLLECTION</Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>

        {/* ── WELCOME CARD ── */}
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeEyebrow}>WELCOME BACK</Text>
          <Text style={styles.userName}>{userName}</Text>
        </View>

        {/* ── CATEGORIES ── */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>CATEGORIES</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Categories")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {MAIN_CATEGORIES.map((cat) => (
          <View key={cat.id}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.categoryCard}
              onPress={() =>
                setExpandedCategory(expandedCategory === cat.id ? null : cat.id)
              }
            >
              <Image source={{ uri: cat.image }} style={styles.catImage} />
              <View style={{ flex: 1 }}>
                <Text style={styles.catName}>{cat.name}</Text>
                <Text style={styles.catSub}>Premium Collection</Text>
              </View>
              <View style={styles.expandPill}>
                <Text style={styles.expandPillText}>
                  {expandedCategory === cat.id ? "−" : "+"}
                </Text>
              </View>
            </TouchableOpacity>

            {expandedCategory === cat.id && (
              <View style={styles.subContainer}>
                {cat.subCategories.map((sub) => (
                  <TouchableOpacity
                    key={sub.id}
                    style={styles.subItem}
                    activeOpacity={0.7}
                    onPress={() => goToProductListing(cat.name, sub.name)}
                  >
                    <Text style={styles.subText}>{sub.name.toUpperCase()}</Text>
                    <Text style={styles.subArrow}>→</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ))}

        {/* ── TRENDING PRODUCTS ── */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>TRENDING</Text>
          <TouchableOpacity onPress={() => goToProductListing("All")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={FEATURED_PRODUCTS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingLeft: 20, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.productCard}
              activeOpacity={0.85}
              onPress={() => goToProductListing(item.category)}
            >
              <Image source={{ uri: item.image }} style={styles.productImage} />
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productPrice}>{item.price}</Text>
            </TouchableOpacity>
          )}
        />

      </ScrollView>
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────
// STYLES  (unchanged)
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: LIGHT },
  loadingContainer: { flex: 1, backgroundColor: CREAM, justifyContent: "center", alignItems: "center" },
  loadingText: { color: MUTED, marginTop: 16, fontSize: 13, fontWeight: "700", letterSpacing: 4 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 22, paddingVertical: 16, backgroundColor: CREAM, borderBottomWidth: 1, borderBottomColor: BORDER },
  logo: { color: DARK, fontSize: 22, fontWeight: "900", letterSpacing: 2 },
  logoThin: { fontWeight: "300", letterSpacing: 3 },
  adminBadge: { backgroundColor: DARK, borderRadius: 6, alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, marginTop: 5 },
  adminText: { fontSize: 9, fontWeight: "800", color: CREAM, letterSpacing: 1.5 },
  headerIcons: { flexDirection: "row", gap: 10 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: LIGHT, borderWidth: 1, borderColor: BORDER, justifyContent: "center", alignItems: "center" },
  iconText: { fontSize: 19 },
  cartBadge: { position: "absolute", top: 6, right: 6, backgroundColor: DARK, width: 17, height: 17, borderRadius: 9, justifyContent: "center", alignItems: "center" },
  badgeText: { fontSize: 9, fontWeight: "800", color: CREAM },
  hero: { height: 480, marginHorizontal: 18, marginTop: 20, justifyContent: "flex-end" },
  overlay: { backgroundColor: "rgba(26,26,26,0.38)", borderRadius: 28, padding: 26 },
  heroTag: { color: "#E8E4DF", fontSize: 11, letterSpacing: 3, fontWeight: "600", marginBottom: 10 },
  heroTitle: { color: "#FFFFFF", fontSize: 44, fontWeight: "900", lineHeight: 50, letterSpacing: 0.5 },
  heroBtn: { marginTop: 22, backgroundColor: CREAM, paddingVertical: 16, borderRadius: 16, alignItems: "center" },
  heroBtnText: { color: DARK, fontWeight: "800", fontSize: 13, letterSpacing: 2 },
  welcomeCard: { backgroundColor: CREAM, marginHorizontal: 18, marginTop: 18, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: BORDER },
  welcomeEyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 2.5, color: MUTED, marginBottom: 6 },
  userName: { color: DARK, fontSize: 26, fontWeight: "900", letterSpacing: 0.5 },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, marginTop: 30, marginBottom: 14 },
  sectionTitle: { color: DARK, fontSize: 13, fontWeight: "800", letterSpacing: 2.5 },
  viewAll: { color: MUTED, fontSize: 13, fontWeight: "600" },
  categoryCard: { backgroundColor: CREAM, marginHorizontal: 18, marginBottom: 12, borderRadius: 22, padding: 16, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: BORDER, shadowColor: DARK, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  catImage: { width: 68, height: 68, borderRadius: 18, marginRight: 14 },
  catName: { color: DARK, fontSize: 18, fontWeight: "800", letterSpacing: 0.3 },
  catSub: { color: MUTED, marginTop: 4, fontSize: 12, letterSpacing: 0.5 },
  expandPill: { width: 32, height: 32, borderRadius: 10, backgroundColor: LIGHT, borderWidth: 1, borderColor: BORDER, alignItems: "center", justifyContent: "center" },
  expandPillText: { color: DARK, fontSize: 18, fontWeight: "400", lineHeight: 22 },
  subContainer: { backgroundColor: LIGHT, marginHorizontal: 22, marginTop: -6, marginBottom: 14, borderRadius: 18, padding: 10, borderWidth: 1, borderColor: BORDER },
  subItem: { backgroundColor: CREAM, borderRadius: 14, padding: 16, marginBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: BORDER },
  subText: { color: DARK, fontSize: 12, fontWeight: "700", letterSpacing: 1.5 },
  subArrow: { color: MUTED, fontSize: 16 },
  productCard: { width: 200, backgroundColor: CREAM, borderRadius: 24, padding: 12, marginRight: 14, borderWidth: 1, borderColor: BORDER, shadowColor: DARK, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 },
  productImage: { width: "100%", height: 230, borderRadius: 18 },
  productName: { color: DARK, fontSize: 15, fontWeight: "800", marginTop: 12, letterSpacing: 0.2 },
  productPrice: { color: MUTED, fontSize: 14, marginTop: 5, fontWeight: "600" },
});

export default HomeScreen;