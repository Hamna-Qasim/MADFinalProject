// frontend/screens/cart.js

import React, { useContext } from "react";
import {
  View, Text, FlatList, TouchableOpacity,
  SafeAreaView, Image, StyleSheet, StatusBar,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CartContext } from "../context/CartContext";

// ─── UrbanThread Palette ───────────────────────────────────────
const DARK   = "#1A1A1A";
const CREAM  = "#F5F0EB";
const LIGHT  = "#F8F6F3";
const MUTED  = "#BBBAB5";
const BORDER = "#EAE6E0";

// ─────────────────────────────────────────────────────────────
const Cart = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { cartItems, removeFromCart, updateQuantity } = useContext(CartContext);

  const increase = (item) => updateQuantity(item.firebaseId, item.quantity + 1);
  const decrease = (item) => {
    if (item.quantity > 1) updateQuantity(item.firebaseId, item.quantity - 1);
  };

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={LIGHT} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={DARK} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerEyebrow}>URBAN THREAD</Text>
          <Text style={styles.headerTitle}>My Cart</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{cartItems.length}</Text>
        </View>
      </View>

      <View style={styles.hairline} />

      {/* ── EMPTY STATE ── */}
      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="bag-outline" size={40} color={MUTED} />
          </View>
          <Text style={styles.emptyTitle}>Your Bag is Empty</Text>
          <Text style={styles.emptySub}>
            Discover our latest collection and add your favourites.
          </Text>
          <TouchableOpacity
            style={styles.shopNowBtn}
            onPress={() => navigation.navigate("MainTabs")}
            activeOpacity={0.8}
          >
            <Text style={styles.shopNowText}>SHOP NOW</Text>
            <Ionicons name="arrow-forward" size={14} color={DARK} style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* ── CART ITEMS ── */}
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.firebaseId}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 260, paddingTop: 8 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.imageBox} resizeMode="cover" />
                ) : (
                  <View style={styles.imageBox}>
                    <Ionicons name="shirt-outline" size={28} color={MUTED} />
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.itemPrice}>₨ {Number(item.price).toLocaleString()}</Text>

                  {/* ── Qty Controls ── */}
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => decrease(item)}>
                      <Ionicons name="remove" size={14} color={DARK} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => increase(item)}>
                      <Ionicons name="add" size={14} color={DARK} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* ── Remove ── */}
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeFromCart(item.firebaseId)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash-outline" size={18} color="#C0392B" />
                </TouchableOpacity>
              </View>
            )}
          />

          {/* ── BOTTOM SUMMARY ── */}
          <View style={[styles.bottomBox, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.dragLine} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>SUBTOTAL</Text>
              <Text style={styles.summaryValue}>₨ {total.toLocaleString()}</Text>
            </View>
            <View style={[styles.summaryRow, { marginTop: 6 }]}>
              <Text style={styles.summaryLabel}>ITEMS</Text>
              <Text style={styles.summaryValue}>{cartItems.length}</Text>
            </View>

            <View style={styles.totalDivider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>TOTAL</Text>
              <Text style={styles.totalPrice}>₨ {total.toLocaleString()}</Text>
            </View>

            {/* ── Buttons ── */}
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.continueBtn}
                onPress={() => navigation.navigate("MainTabs")}
                activeOpacity={0.8}
              >
                <Ionicons name="storefront-outline" size={16} color={DARK} />
                <Text style={styles.continueText}>CONTINUE</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkoutBtn}
                onPress={() => navigation.navigate("Checkout")}
                activeOpacity={0.8}
              >
                <Text style={styles.checkoutText}>CHECKOUT</Text>
                <Ionicons name="arrow-forward" size={16} color={CREAM} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

// ─── Styles (unchanged) ───────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: LIGHT },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14 },
  backBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER, justifyContent: "center", alignItems: "center" },
  headerCenter: { alignItems: "center" },
  headerEyebrow: { fontSize: 9, fontWeight: "800", letterSpacing: 3, color: MUTED, textTransform: "uppercase" },
  headerTitle: { fontSize: 20, fontWeight: "700", color: DARK, letterSpacing: 0.3, marginTop: 1 },
  countBadge: { width: 42, height: 42, borderRadius: 21, backgroundColor: DARK, justifyContent: "center", alignItems: "center" },
  countBadgeText: { color: CREAM, fontSize: 14, fontWeight: "700" },
  hairline: { height: 1, backgroundColor: BORDER },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 },
  emptyIconWrap: { width: 88, height: 88, borderRadius: 44, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER, justifyContent: "center", alignItems: "center", marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: DARK, letterSpacing: 0.3, marginBottom: 8 },
  emptySub: { fontSize: 13, color: MUTED, textAlign: "center", lineHeight: 20, marginBottom: 28 },
  shopNowBtn: { flexDirection: "row", alignItems: "center", backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 30 },
  shopNowText: { fontSize: 12, fontWeight: "800", letterSpacing: 2, color: DARK, textTransform: "uppercase" },
  card: { flexDirection: "row", backgroundColor: "#FFFFFF", marginHorizontal: 16, marginTop: 12, padding: 14, borderRadius: 18, alignItems: "center", borderWidth: 1, borderColor: BORDER },
  imageBox: { width: 72, height: 72, borderRadius: 14, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER, marginRight: 14, justifyContent: "center", alignItems: "center", overflow: "hidden" },
  itemName: { fontSize: 15, fontWeight: "700", color: DARK, letterSpacing: 0.2 },
  itemPrice: { marginTop: 4, color: MUTED, fontSize: 13, letterSpacing: 0.3 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  qtyBtn: { width: 30, height: 30, borderRadius: 8, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER, justifyContent: "center", alignItems: "center" },
  qtyText: { marginHorizontal: 14, fontWeight: "700", fontSize: 15, color: DARK, minWidth: 16, textAlign: "center" },
  removeBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#FDECEA", borderWidth: 1, borderColor: "#F5C6C0", justifyContent: "center", alignItems: "center", marginLeft: 10 },
  bottomBox: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#FFFFFF", paddingTop: 14, paddingHorizontal: 20, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderTopWidth: 1, borderColor: BORDER, elevation: 20, shadowColor: DARK, shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.06, shadowRadius: 12 },
  dragLine: { width: 44, height: 4, borderRadius: 10, backgroundColor: BORDER, alignSelf: "center", marginBottom: 16 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 2, color: MUTED, textTransform: "uppercase" },
  summaryValue: { fontSize: 13, fontWeight: "600", color: DARK },
  totalDivider: { height: 1, backgroundColor: BORDER, marginVertical: 12 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  totalLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 2.5, color: DARK, textTransform: "uppercase" },
  totalPrice: { fontSize: 24, fontWeight: "800", color: DARK, letterSpacing: 0.3 },
  btnRow: { flexDirection: "row", gap: 10 },
  continueBtn: { flex: 1, flexDirection: "row", gap: 6, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER, justifyContent: "center", alignItems: "center", paddingVertical: 15, borderRadius: 14 },
  continueText: { fontSize: 11, fontWeight: "800", letterSpacing: 1.5, color: DARK, textTransform: "uppercase" },
  checkoutBtn: { flex: 1.3, flexDirection: "row", backgroundColor: DARK, justifyContent: "center", alignItems: "center", paddingVertical: 15, borderRadius: 14 },
  checkoutText: { fontSize: 11, fontWeight: "800", letterSpacing: 1.5, color: CREAM, textTransform: "uppercase" },
});

export default Cart;