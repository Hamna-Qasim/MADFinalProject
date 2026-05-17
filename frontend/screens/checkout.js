// ─────────────────────────────────────────────────────────────
//  UrbanThread — checkout.js
//  Location: frontend/screens/checkout.js
// ─────────────────────────────────────────────────────────────

import React, { useState, useEffect, useContext } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, SafeAreaView, Modal, TextInput, StatusBar, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, addDoc, serverTimestamp, getDocs } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { Formik } from "formik";
import { CartContext } from "../context/CartContext";

// ── Theme ──────────────────────────────────────────────────────
const T = {
  dark:     "#1A1A1A",
  cream:    "#F5F0EB",
  bg:       "#F8F6F3",
  surface:  "#FFFFFF",
  muted:    "#BBBAB5",
  border:   "#EAE6E0",
  inputBg:  "#F8F6F3",
  danger:   "#C0392B",
  dangerBg: "#FDEDEC",
};

// ─────────────────────────────────────────────────────────────
const Checkout = ({ navigation }) => {
  // ── Read cart from context; clear it after order ──
  const { cartItems, clearCart } = useContext(CartContext);
  const insets = useSafeAreaInsets();

  const [payment,        setPayment]        = useState("cod");
  const [loading,        setLoading]        = useState(false);
  const [successModal,   setSuccessModal]   = useState(false);
  const [invoiceData,    setInvoiceData]    = useState(null);
  const [savedUser,      setSavedUser]      = useState(null);
  const [editingAddress, setEditingAddress] = useState(true);
  const [orderHistory,   setOrderHistory]   = useState([]);
  const [cardName,       setCardName]       = useState("");
  const [cardNumber,     setCardNumber]     = useState("");
  const [expiry,         setExpiry]         = useState("");
  const [cvv,            setCvv]            = useState("");

  useEffect(() => { loadUserData(); fetchOrderHistory(); }, []);

  const loadUserData = async () => {
    try {
      const user = await AsyncStorage.getItem("checkoutUser");
      if (user) { setSavedUser(JSON.parse(user)); setEditingAddress(false); }
    } catch (e) { console.log(e); }
  };

  const fetchOrderHistory = async () => {
    try {
      const snap = await getDocs(collection(db, "orders"));
      setOrderHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) { console.log(e); }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = payment === "cod" ? 150 : 0;
  const total    = subtotal + delivery;

  const placeOrder = async (values) => {
    if (!values.name || !values.email || !values.phone || !values.city || !values.address)
      return Alert.alert("Missing Fields", "Please fill all delivery details.");
    if (payment === "card" && (!cardName || !cardNumber || !expiry || !cvv))
      return Alert.alert("Missing Fields", "Please fill in all card details.");

    setLoading(true);
    try {
      await AsyncStorage.setItem("checkoutUser", JSON.stringify(values));
      const invoiceId = "INV-" + Date.now();
      const orderDate = new Date().toLocaleDateString();
      const invoice   = {
        invoiceId, customerName: values.name, email: values.email,
        phone: values.phone, city: values.city, address: values.address,
        items: cartItems, subtotal, delivery, total, payment,
        cardDetails: payment === "card" ? { cardName, cardNumber, expiry } : null,
        date: orderDate,
      };
      setInvoiceData(invoice);
      await addDoc(collection(db, "orders"), { ...invoice, createdAt: serverTimestamp() });
      fetchOrderHistory();
      clearCart();           // ← empty the shared cart
      setSuccessModal(true);
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const initialValues = {
    name:    savedUser?.name    || "",
    email:   savedUser?.email   || "",
    phone:   savedUser?.phone   || "",
    city:    savedUser?.city    || "",
    address: savedUser?.address || "",
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={T.bg} />

      {/* ── Header ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={T.dark} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Checkout</Text>
        <Ionicons name="shield-checkmark-outline" size={22} color={T.dark} />
      </View>

      <Formik initialValues={initialValues} enableReinitialize onSubmit={placeOrder}>
        {({ handleChange, handleSubmit, values }) => (
          <>
            <ScrollView showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 220 }}>

              {/* ── Delivery Details ── */}
              <View style={s.card}>
                <View style={s.cardHeader}>
                  <Text style={s.sectionTitle}>Delivery Details</Text>
                  {savedUser && (
                    <TouchableOpacity onPress={() => setEditingAddress(!editingAddress)}>
                      <Text style={s.changeText}>{editingAddress ? "Save" : "Change"}</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {!editingAddress ? (
                  <>
                    <InfoRow icon="person-outline"   value={values.name}    />
                    <InfoRow icon="mail-outline"     value={values.email}   />
                    <InfoRow icon="call-outline"     value={values.phone}   />
                    <InfoRow icon="business-outline" value={values.city}    />
                    <InfoRow icon="location-outline" value={values.address} />
                  </>
                ) : (
                  <>
                    <FormField icon="person-outline"   placeholder="Full Name"    value={values.name}    onChangeText={handleChange("name")} />
                    <FormField icon="mail-outline"     placeholder="Email"        value={values.email}   onChangeText={handleChange("email")} />
                    <FormField icon="call-outline"     placeholder="Phone Number" value={values.phone}   onChangeText={handleChange("phone")}   keyboardType="number-pad" />
                    <FormField icon="business-outline" placeholder="City"         value={values.city}    onChangeText={handleChange("city")} />
                    <FormField icon="location-outline" placeholder="Address"      value={values.address} onChangeText={handleChange("address")} />
                  </>
                )}
              </View>

              {/* ── Payment Method ── */}
              <View style={s.card}>
                <Text style={s.sectionTitle}>Payment Method</Text>

                <TouchableOpacity style={[s.paymentBox, payment === "cod" && s.paymentActive]} onPress={() => setPayment("cod")}>
                  <View style={s.paymentLeft}>
                    <View style={[s.paymentIcon, payment === "cod" && s.paymentIconActive]}>
                      <Ionicons name="cash-outline" size={20} color={payment === "cod" ? T.cream : T.dark} />
                    </View>
                    <View>
                      <Text style={s.paymentTitle}>Cash on Delivery</Text>
                      <Text style={s.paymentSub}>Delivery charges Rs. 150</Text>
                    </View>
                  </View>
                  <Ionicons name={payment === "cod" ? "radio-button-on" : "radio-button-off"} size={22} color={T.dark} />
                </TouchableOpacity>

                <TouchableOpacity style={[s.paymentBox, payment === "card" && s.paymentActive]} onPress={() => setPayment("card")}>
                  <View style={s.paymentLeft}>
                    <View style={[s.paymentIcon, payment === "card" && s.paymentIconActive]}>
                      <Ionicons name="card-outline" size={20} color={payment === "card" ? T.cream : T.dark} />
                    </View>
                    <View>
                      <Text style={s.paymentTitle}>Card Payment</Text>
                      <Text style={s.paymentSub}>Visa / Mastercard</Text>
                    </View>
                  </View>
                  <Ionicons name={payment === "card" ? "radio-button-on" : "radio-button-off"} size={22} color={T.dark} />
                </TouchableOpacity>

                {payment === "card" && (
                  <View style={{ marginTop: 8, gap: 4 }}>
                    <FormField icon="person-outline"      placeholder="Card Holder Name" value={cardName}   onChangeText={setCardName} />
                    <FormField icon="card-outline"        placeholder="Card Number"      value={cardNumber} onChangeText={setCardNumber} keyboardType="number-pad" />
                    <FormField icon="calendar-outline"    placeholder="Expiry (MM/YY)"   value={expiry}     onChangeText={setExpiry} />
                    <FormField icon="lock-closed-outline" placeholder="CVV"              value={cvv}        onChangeText={setCvv} keyboardType="number-pad" />
                  </View>
                )}
              </View>

              {/* ── Order History ── */}
              <View style={s.card}>
                <Text style={s.sectionTitle}>Order History</Text>
                {orderHistory.length === 0 ? (
                  <View style={s.emptyHistory}>
                    <Ionicons name="receipt-outline" size={32} color={T.muted} />
                    <Text style={s.emptyHistoryText}>No previous orders</Text>
                  </View>
                ) : (
                  orderHistory.map((order, i) => (
                    <View key={i} style={s.historyBox}>
                      <View style={s.historyRow}>
                        <Text style={s.historyLabel}>Invoice</Text>
                        <Text style={s.historyValue}>{order.invoiceId}</Text>
                      </View>
                      <View style={s.historyRow}>
                        <Text style={s.historyLabel}>Date</Text>
                        <Text style={s.historyValue}>{order.date}</Text>
                      </View>
                      <View style={s.historyRow}>
                        <Text style={s.historyLabel}>Total</Text>
                        <Text style={s.historyValue}>Rs. {order.total}</Text>
                      </View>
                      <View style={s.historyRow}>
                        <Text style={s.historyLabel}>Payment</Text>
                        <Text style={s.historyValue}>{order.payment?.toUpperCase()}</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>

              {/* ── Order Summary ── */}
              <View style={s.card}>
                <Text style={s.sectionTitle}>Order Summary</Text>
                {cartItems.map((item, i) => (
                  <View key={i} style={s.summaryRow}>
                    <Text style={s.summaryName}>{item.name} × {item.quantity}</Text>
                    <Text style={s.summaryPrice}>Rs. {item.price * item.quantity}</Text>
                  </View>
                ))}
                <View style={s.divider} />
                <View style={s.summaryRow}>
                  <Text style={s.summaryLabel}>Subtotal</Text>
                  <Text style={s.summaryLabel}>Rs. {subtotal}</Text>
                </View>
                <View style={s.summaryRow}>
                  <Text style={s.summaryLabel}>Delivery</Text>
                  <Text style={s.summaryLabel}>Rs. {delivery}</Text>
                </View>
                <View style={s.divider} />
                <View style={s.summaryRow}>
                  <Text style={s.totalText}>Total</Text>
                  <Text style={s.totalText}>Rs. {total}</Text>
                </View>
              </View>

            </ScrollView>

            {/* ── Bottom Bar ── */}
            <View style={[s.bottomBar, { paddingBottom: insets.bottom + 14 }]}>
              <View style={s.dragHandle} />
              <View style={s.totalRow}>
                <View>
                  <Text style={s.totalBarLabel}>Total Amount</Text>
                  <Text style={s.totalBarPrice}>Rs. {total}</Text>
                </View>
                <View style={s.itemBadge}>
                  <Text style={s.itemBadgeText}>{cartItems.length} item{cartItems.length !== 1 ? "s" : ""}</Text>
                </View>
              </View>
              <View style={s.btnRow}>
                <TouchableOpacity style={s.cartBackBtn} onPress={() => navigation.goBack()}>
                  <Ionicons name="bag-outline" size={18} color={T.dark} />
                  <Text style={s.cartBackText}>Cart</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.placeBtn, loading && { opacity: 0.7 }]} onPress={handleSubmit} disabled={loading}>
                  {loading
                    ? <ActivityIndicator color={T.cream} size="small" />
                    : <>
                        <Text style={s.placeBtnText}>Place Order</Text>
                        <Ionicons name="lock-closed" size={16} color={T.cream} />
                      </>}
                </TouchableOpacity>
              </View>
            </View>

            {/* ── Success Modal ── */}
            <Modal visible={successModal} transparent animationType="slide">
              <View style={s.modalOverlay}>
                <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center" }}>
                  <View style={s.modalBox}>

                    <View style={s.successIcon}>
                      <Ionicons name="checkmark" size={44} color={T.cream} />
                    </View>
                    <Text style={s.successTitle}>Order Placed!</Text>
                    <Text style={s.successSub}>Your order has been confirmed successfully.</Text>

                    {invoiceData && (
                      <View style={s.invoiceBox}>
                        <Text style={s.invoiceHeading}>Invoice Details</Text>
                        <View style={s.historyRow}>
                          <Text style={s.historyLabel}>Invoice ID</Text>
                          <Text style={s.historyValue}>{invoiceData.invoiceId}</Text>
                        </View>
                        <View style={s.historyRow}>
                          <Text style={s.historyLabel}>Date</Text>
                          <Text style={s.historyValue}>{invoiceData.date}</Text>
                        </View>
                        <View style={s.historyRow}>
                          <Text style={s.historyLabel}>Payment</Text>
                          <Text style={s.historyValue}>{invoiceData.payment?.toUpperCase()}</Text>
                        </View>
                        <View style={s.divider} />
                        {invoiceData.items.map((item, i) => (
                          <View key={i} style={s.summaryRow}>
                            <Text style={s.summaryName}>{item.name} × {item.quantity}</Text>
                            <Text style={s.summaryPrice}>Rs. {item.price * item.quantity}</Text>
                          </View>
                        ))}
                        <View style={s.divider} />
                        <View style={s.summaryRow}>
                          <Text style={s.totalText}>Total</Text>
                          <Text style={s.totalText}>Rs. {invoiceData.total}</Text>
                        </View>
                      </View>
                    )}

                    <TouchableOpacity
                      style={s.modalBtn}
                      onPress={() => {
                        setSuccessModal(false);
                        navigation.navigate("MainTabs");
                      }}
                    >
                      <Text style={s.modalBtnText}>Continue Shopping</Text>
                      <Ionicons name="arrow-forward" size={16} color={T.cream} />
                    </TouchableOpacity>

                  </View>
                </ScrollView>
              </View>
            </Modal>
          </>
        )}
      </Formik>
    </SafeAreaView>
  );
};

// ── Sub-components ────────────────────────────────────────────
const InfoRow = ({ icon, value }) => (
  <View style={s.infoRow}>
    <Ionicons name={icon} size={18} color={T.muted} />
    <Text style={s.infoText}>{value}</Text>
  </View>
);

const FormField = ({ icon, placeholder, value, onChangeText, keyboardType }) => (
  <View style={s.formField}>
    <Ionicons name={icon} size={17} color={T.muted} style={{ marginRight: 9 }} />
    <TextInput
      placeholder={placeholder}
      placeholderTextColor={T.muted}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      style={s.formInput}
    />
  </View>
);

export default Checkout;

// ─────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: T.bg },
  header:         { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 18, paddingTop: 14, paddingBottom: 12 },
  headerTitle:    { fontSize: 20, fontWeight: "800", color: T.dark, letterSpacing: -0.3 },
  backBtn:        { width: 40, height: 40, borderRadius: 50, backgroundColor: T.surface, borderWidth: 1.5, borderColor: T.border, justifyContent: "center", alignItems: "center" },
  card:           { backgroundColor: T.surface, marginHorizontal: 16, marginTop: 14, padding: 18, borderRadius: 20, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  cardHeader:     { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  sectionTitle:   { fontSize: 15, fontWeight: "800", color: T.dark, letterSpacing: -0.2, marginBottom: 14 },
  changeText:     { fontSize: 13, fontWeight: "700", color: T.dark, textDecorationLine: "underline" },
  infoRow:        { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 10 },
  infoText:       { fontSize: 14, color: T.dark, flex: 1 },
  formField:      { flexDirection: "row", alignItems: "center", backgroundColor: T.inputBg, borderRadius: 13, borderWidth: 1.5, borderColor: T.border, paddingHorizontal: 13, height: 48, marginBottom: 10 },
  formInput:      { flex: 1, fontSize: 14, color: T.dark, padding: 0 },
  paymentBox:        { borderWidth: 1.5, borderColor: T.border, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  paymentActive:     { borderColor: T.dark, backgroundColor: T.cream },
  paymentLeft:       { flexDirection: "row", alignItems: "center", gap: 12 },
  paymentIcon:       { width: 38, height: 38, borderRadius: 50, backgroundColor: T.bg, justifyContent: "center", alignItems: "center" },
  paymentIconActive: { backgroundColor: T.dark },
  paymentTitle:      { fontSize: 14, fontWeight: "700", color: T.dark },
  paymentSub:        { fontSize: 12, color: T.muted, marginTop: 2 },
  emptyHistory:      { alignItems: "center", paddingVertical: 16, gap: 6 },
  emptyHistoryText:  { fontSize: 13, color: T.muted, fontWeight: "600" },
  historyBox:        { backgroundColor: T.bg, padding: 14, borderRadius: 13, marginBottom: 10, gap: 6 },
  historyRow:        { flexDirection: "row", justifyContent: "space-between" },
  historyLabel:      { fontSize: 12, color: T.muted, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 },
  historyValue:      { fontSize: 12, color: T.dark, fontWeight: "700" },
  summaryRow:        { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  summaryName:       { fontSize: 13, color: "#555", flex: 1 },
  summaryPrice:      { fontSize: 13, fontWeight: "700", color: T.dark },
  summaryLabel:      { fontSize: 13, color: T.muted },
  divider:           { height: 1, backgroundColor: T.border, marginVertical: 10 },
  totalText:         { fontSize: 15, fontWeight: "800", color: T.dark },
  bottomBar:         { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: T.surface, paddingTop: 14, paddingHorizontal: 20, borderTopLeftRadius: 28, borderTopRightRadius: 28, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 16, elevation: 20 },
  dragHandle:        { width: 40, height: 4, borderRadius: 2, backgroundColor: T.border, alignSelf: "center", marginBottom: 16 },
  totalRow:          { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  totalBarLabel:     { fontSize: 12, color: T.muted, marginBottom: 4, letterSpacing: 0.3, textTransform: "uppercase" },
  totalBarPrice:     { fontSize: 26, fontWeight: "800", color: T.dark },
  itemBadge:         { backgroundColor: T.bg, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 50, borderWidth: 1.5, borderColor: T.border },
  itemBadgeText:     { fontSize: 13, fontWeight: "700", color: T.dark },
  btnRow:            { flexDirection: "row", gap: 10 },
  cartBackBtn:       { flex: 1, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, backgroundColor: T.bg, paddingVertical: 14, borderRadius: 50, borderWidth: 1.5, borderColor: T.border },
  cartBackText:      { fontWeight: "700", color: T.dark, fontSize: 14 },
  placeBtn:          { flex: 1.4, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, backgroundColor: T.dark, paddingVertical: 14, borderRadius: 50 },
  placeBtnText:      { color: T.cream, fontWeight: "700", fontSize: 15 },
  modalOverlay:      { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
  modalBox:          { width: "90%", backgroundColor: T.surface, borderRadius: 24, padding: 26, alignSelf: "center", marginVertical: 40, alignItems: "center" },
  successIcon:       { width: 80, height: 80, borderRadius: 40, backgroundColor: T.dark, justifyContent: "center", alignItems: "center", marginBottom: 16 },
  successTitle:      { fontSize: 22, fontWeight: "800", color: T.dark, marginBottom: 6 },
  successSub:        { fontSize: 13, color: T.muted, textAlign: "center", marginBottom: 20, letterSpacing: 0.3 },
  invoiceBox:        { width: "100%", backgroundColor: T.bg, borderRadius: 16, padding: 16, marginBottom: 20 },
  invoiceHeading:    { fontSize: 14, fontWeight: "800", color: T.dark, marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  modalBtn:          { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: T.dark, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 50 },
  modalBtnText:      { color: T.cream, fontWeight: "700", fontSize: 15 },
});