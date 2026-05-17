// ─────────────────────────────────────────────────────────────
//  UrbanThread — ProductListingScreen.js
//  Path: frontend/screens/ProductListingScreen.js
// ─────────────────────────────────────────────────────────────

import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  ActivityIndicator, Alert, Modal, TextInput,
  ScrollView, SafeAreaView, StatusBar, StyleSheet,
} from 'react-native';

import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import * as ImagePicker from 'expo-image-picker';
import { signOut } from 'firebase/auth';

import { db, auth } from '../../firebaseConfig';
import { CartContext } from '../context/CartContext';

// ─── Theme ────────────────────────────────────────────────────
const DARK    = "#1A1A1A";
const CREAM   = "#F5F0EB";
const LIGHT   = "#F8F6F3";
const MUTED   = "#BBBAB5";
const BORDER  = "#EAE6E0";
const SURFACE = "#FFFFFF";

// ─── Data ─────────────────────────────────────────────────────
const CATEGORY_MAP = {
  All:       [],
  Women:     ["Summer", "Winter", "Stitch", "Unstitch"],
  Men:       ["Summer", "Winter", "Stitch", "Unstitch"],
  Fragrance: ["Male", "Female"],
  Sale:      ["Discounted"],
};

const BLANK = {
  name: "", price: "", category: "Women",
  subcategory: "Summer", stock: "", image: "",
};

// ─────────────────────────────────────────────────────────────
export default function ProductListingScreen({ navigation, route }) {
  const { userEmail, adminEmail } = route.params ?? {};
  const isAdmin =
    userEmail?.trim().toLowerCase() === adminEmail?.trim().toLowerCase();

  // ── Use shared CartContext ──
  const { addToCart, cartCount } = useContext(CartContext);

  // ── Read initial filters from navigation params ──
  const initCategory = route.params?.category ?? "All";
  const initSub      = route.params?.subCategory ?? "";

  const [products, setProducts] = useState([]);
  const [filtered, setFiltered]  = useState([]);
  const [loading, setLoading]    = useState(true);
  const [category, setCategory]  = useState(initCategory);
  const [sub, setSub]            = useState(initSub);
  const [search, setSearch]      = useState("");
  const [modal, setModal]        = useState(false);
  const [editing, setEditing]    = useState(null);
  const [form, setForm]          = useState(BLANK);
  const [saving, setSaving]      = useState(false);

  // ── Load on mount; re-filter if nav params change ──
  useEffect(() => { loadProducts(); }, []);

  useEffect(() => {
    if (products.length > 0) {
      applyFilter(products, initCategory, initSub, "");
      setCategory(initCategory);
      setSub(initSub);
    }
  }, [route.params?.category, route.params?.subCategory]);

  // ─── Data ────────────────────────────────────────────────────
  const loadProducts = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "products"));
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setProducts(data);
      applyFilter(data, initCategory, initSub, "");
    } catch {
      Alert.alert("Error", "Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (list, cat, s, q = "") => {
    let r = cat === "All" ? list : list.filter(p => p.category === cat);
    if (s) r = r.filter(p => p.subcategory === s);
    if (q) r = r.filter(p => p.name?.toLowerCase().includes(q.toLowerCase()));
    setFiltered(r);
  };

  const pickCategory = (cat) => {
    setCategory(cat); setSub("");
    applyFilter(products, cat, "", search);
  };

  const pickSub = (s) => {
    const next = s === sub ? "" : s;
    setSub(next);
    applyFilter(products, category, next, search);
  };

  const onSearch = (q) => {
    setSearch(q);
    applyFilter(products, category, sub, q);
  };

  // ─── Auth ─────────────────────────────────────────────────────
  const logout = async () => {
    try { await signOut(auth); }
    catch { Alert.alert("Error", "Logout failed."); }
  };

  // ─── Image ────────────────────────────────────────────────────
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow gallery access.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [4, 3], quality: 0.7,
    });
    if (!result.canceled) setForm(f => ({ ...f, image: result.assets[0].uri }));
  };

  // ─── CRUD ─────────────────────────────────────────────────────
  const openAdd = () => { setEditing(null); setForm(BLANK); setModal(true); };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name, price: String(p.price),
      category: p.category, subcategory: p.subcategory || "",
      stock: String(p.stock), image: p.image || "",
    });
    setModal(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.price.trim())
      return Alert.alert("Required", "Name & Price are required.");
    if (form.stock === "" || isNaN(Number(form.stock)))
      return Alert.alert("Required", "Enter a valid stock number.");
    setSaving(true);
    const n = parseInt(form.stock);
    const payload = {
      name: form.name.trim(), price: parseFloat(form.price),
      category: form.category, subcategory: form.subcategory,
      stock: n, stockStatus: n === 0 ? "Out of Stock" : "In Stock",
      image: form.image,
    };
    try {
      editing
        ? await updateDoc(doc(db, "products", editing.id), payload)
        : await addDoc(collection(db, "products"), payload);
      setModal(false);
      loadProducts();
    } catch {
      Alert.alert("Error", "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const remove = (p) => Alert.alert("Delete", `Remove "${p.name}"?`, [
    { text: "Cancel", style: "cancel" },
    {
      text: "Delete", style: "destructive", onPress: async () => {
        try { await deleteDoc(doc(db, "products", p.id)); loadProducts(); }
        catch { Alert.alert("Error", "Could not delete."); }
      },
    },
  ]);

  const changeStock = async (p, delta) => {
    const n = Math.max(0, (p.stock || 0) + delta);
    try {
      await updateDoc(doc(db, "products", p.id), {
        stock: n, stockStatus: n === 0 ? "Out of Stock" : "In Stock",
      });
      loadProducts();
    } catch { Alert.alert("Error", "Stock update failed."); }
  };

  // ─── Add to cart via CartContext ──────────────────────────────
  const handleAddToCart = (item) => {
    addToCart({
      firebaseId: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: 1,
    });
    Alert.alert("Added", `${item.name} added to cart.`);
  };

  // ─── Card ─────────────────────────────────────────────────────
  const renderProduct = ({ item }) => {
    const oos = item.stock === 0 || item.stockStatus === "Out of Stock";
    return (
      <View style={s.card}>
        {item.image
          ? <Image source={{ uri: item.image }} style={s.img} resizeMode="cover" />
          : <View style={s.imgEmpty}><Text style={s.imgEmptyTxt}>NO IMAGE</Text></View>}

        <View style={[s.badge, oos && s.badgeOos]}>
          <Text style={s.badgeTxt}>{oos ? "OUT OF STOCK" : `${item.stock} LEFT`}</Text>
        </View>

        <View style={s.cardInfo}>
          <Text style={s.pName} numberOfLines={2}>{item.name}</Text>
          <Text style={s.pMeta}>{item.category}{item.subcategory ? ` · ${item.subcategory}` : ""}</Text>
          <Text style={s.pPrice}>Rs. {item.price?.toFixed(0)}</Text>
        </View>

        {isAdmin ? (
          <View style={s.adminBox}>
            <View style={s.stockRow}>
              <TouchableOpacity style={s.sqBtn} onPress={() => changeStock(item, -1)} disabled={item.stock === 0}>
                <Text style={s.sqBtnTxt}>−</Text>
              </TouchableOpacity>
              <Text style={s.stockNum}>{item.stock ?? 0}</Text>
              <TouchableOpacity style={s.sqBtn} onPress={() => changeStock(item, +1)}>
                <Text style={s.sqBtnTxt}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={s.actionRow}>
              <TouchableOpacity style={s.editBtn} onPress={() => openEdit(item)}>
                <Text style={s.editTxt}>EDIT</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.delBtn} onPress={() => remove(item)}>
                <Text style={s.delTxt}>DELETE</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={s.userBox}>
            <TouchableOpacity
              style={[s.cartBtn, oos && s.cartBtnOff]}
              onPress={() => handleAddToCart(item)}
              disabled={oos}
            >
              <Text style={s.cartTxt}>{oos ? "OUT OF STOCK" : "ADD TO CART"}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const subs = CATEGORY_MAP[category] || [];

  // ─── Render ───────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={LIGHT} />

      {/* Header */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Text style={s.backTxt}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={s.headerTitle}>URBANTHREAD</Text>
            <Text style={s.headerSub}>{isAdmin ? "ADMIN MODE" : `${cartCount} IN CART`}</Text>
          </View>
        </View>

        <View style={s.headerBtns}>
          {isAdmin && (
            <TouchableOpacity style={s.addBtn} onPress={openAdd}>
              <Text style={s.addTxt}>+ ADD</Text>
            </TouchableOpacity>
          )}
          {!isAdmin && (
            <TouchableOpacity style={s.cartIconBtn} onPress={() => navigation.navigate("Cart")}>
              <Text style={s.cartIconTxt}>🛒</Text>
              {cartCount > 0 && (
                <View style={s.cartBadge}>
                  <Text style={s.cartBadgeTxt}>{cartCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.logoutBtn} onPress={logout}>
            <Text style={s.logoutTxt}>LOGOUT</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={s.searchWrap}>
        <Text style={s.searchIcon}>🔍</Text>
        <TextInput
          style={s.searchInput}
          placeholder="Search products..."
          placeholderTextColor={MUTED}
          value={search}
          onChangeText={onSearch}
          autoCapitalize="none"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => onSearch("")}>
            <Text style={s.searchClear}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={s.tabBarWrap} contentContainerStyle={s.tabBar}>
        {Object.keys(CATEGORY_MAP).map(cat => (
          <TouchableOpacity key={cat} style={s.tabItem} onPress={() => pickCategory(cat)}>
            <Text style={[s.tabTxt, category === cat && s.tabTxtActive]}>{cat.toUpperCase()}</Text>
            {category === cat && <View style={s.tabUnderline} />}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Subcategory Chips */}
      {subs.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={s.subScrollWrap} contentContainerStyle={s.subScroll}>
          {subs.map(sv => (
            <TouchableOpacity key={sv}
              style={[s.subChip, sub === sv && s.subChipActive]}
              onPress={() => pickSub(sv)}>
              <Text style={[s.subChipTxt, sub === sv && s.subChipTxtActive]}>{sv.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <View style={s.divider} />

      {/* Grid */}
      {loading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" color={DARK} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={s.center}>
          <Text style={s.emptyIcon}>🛍</Text>
          <Text style={s.emptyTxt}>{search ? `No results for "${search}"` : "No products found"}</Text>
          <Text style={s.emptySub}>{search ? "Try a different keyword" : "Try a different category"}</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderProduct}
          keyExtractor={i => i.id}
          numColumns={2}
          columnWrapperStyle={s.row}
          contentContainerStyle={s.grid}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add / Edit Modal */}
      <Modal visible={modal} animationType="slide" transparent>
        <View style={s.overlay}>
          <ScrollView contentContainerStyle={s.sheetScroll} keyboardShouldPersistTaps="handled">
            <View style={s.sheet}>
              <View style={s.sheetHandle} />
              <Text style={s.sheetTitle}>{editing ? "EDIT PRODUCT" : "NEW PRODUCT"}</Text>

              {[
                { ph: "Product Name *", key: "name", kb: "default" },
                { ph: "Price (Rs.) *",  key: "price", kb: "numeric" },
                { ph: "Stock Qty *",    key: "stock", kb: "numeric" },
              ].map(({ ph, key, kb }) => (
                <TextInput
                  key={key}
                  style={s.input}
                  placeholder={ph}
                  placeholderTextColor={MUTED}
                  value={form[key]}
                  onChangeText={v => setForm(f => ({ ...f, [key]: v }))}
                  keyboardType={kb}
                  autoCapitalize="none"
                />
              ))}

              <Text style={s.fieldLabel}>Product Image</Text>
              <TouchableOpacity style={s.imgPickerBtn} onPress={pickImage}>
                {form.image
                  ? <Image source={{ uri: form.image }} style={s.imgPreview} resizeMode="cover" />
                  : <View style={s.imgPickerEmpty}>
                      <Text style={s.imgPickerIcon}>📷</Text>
                      <Text style={s.imgPickerTxt}>Tap to upload from gallery</Text>
                    </View>}
              </TouchableOpacity>
              {form.image
                ? <TouchableOpacity onPress={() => setForm(f => ({ ...f, image: "" }))}>
                    <Text style={s.imgClearTxt}>✕ Remove image</Text>
                  </TouchableOpacity>
                : null}

              <Text style={s.fieldLabel}>Category</Text>
              <View style={s.chipRow}>
                {["Women", "Men", "Fragrance", "Sale"].map(cat => (
                  <TouchableOpacity key={cat}
                    style={[s.chip, form.category === cat && s.chipOn]}
                    onPress={() => setForm(f => ({ ...f, category: cat, subcategory: CATEGORY_MAP[cat][0] || "" }))}>
                    <Text style={[s.chipTxt, form.category === cat && s.chipTxtOn]}>{cat.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {CATEGORY_MAP[form.category]?.length > 0 && (
                <>
                  <Text style={s.fieldLabel}>Subcategory</Text>
                  <View style={s.chipRow}>
                    {CATEGORY_MAP[form.category].map(sv => (
                      <TouchableOpacity key={sv}
                        style={[s.chip, form.subcategory === sv && s.chipOn]}
                        onPress={() => setForm(f => ({ ...f, subcategory: sv }))}>
                        <Text style={[s.chipTxt, form.subcategory === sv && s.chipTxtOn]}>{sv.toUpperCase()}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              )}

              <View style={s.sheetBtns}>
                <TouchableOpacity style={s.cancelBtn} onPress={() => setModal(false)}>
                  <Text style={s.cancelTxt}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.saveBtn} onPress={save} disabled={saving}>
                  {saving
                    ? <ActivityIndicator color={SURFACE} size="small" />
                    : <Text style={s.saveTxt}>SAVE PRODUCT</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles (unchanged) ───────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: LIGHT },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 14 },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER, justifyContent: "center", alignItems: "center" },
  backTxt: { fontSize: 18, color: DARK, fontWeight: "600" },
  headerTitle: { fontSize: 20, fontWeight: "800", color: DARK, letterSpacing: 2 },
  headerSub: { fontSize: 10, color: MUTED, marginTop: 2, letterSpacing: 1.5 },
  headerBtns: { flexDirection: "row", alignItems: "center", gap: 8 },
  addBtn: { backgroundColor: DARK, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 },
  addTxt: { color: SURFACE, fontWeight: "700", fontSize: 11, letterSpacing: 1 },
  logoutBtn: { backgroundColor: CREAM, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: BORDER },
  logoutTxt: { color: DARK, fontWeight: "700", fontSize: 11, letterSpacing: 1 },
  cartIconBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: CREAM, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: BORDER },
  cartIconTxt: { fontSize: 18 },
  cartBadge: { position: "absolute", top: -4, right: -4, backgroundColor: DARK, borderRadius: 8, minWidth: 16, height: 16, justifyContent: "center", alignItems: "center", paddingHorizontal: 3 },
  cartBadgeTxt: { color: SURFACE, fontSize: 9, fontWeight: "800" },
  searchWrap: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, marginBottom: 12, backgroundColor: SURFACE, borderRadius: 12, borderWidth: 1.5, borderColor: BORDER, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  searchIcon: { fontSize: 14 },
  searchInput: { flex: 1, fontSize: 14, color: DARK, padding: 0 },
  searchClear: { fontSize: 12, color: MUTED, fontWeight: "700", padding: 2 },
  tabBarWrap: { flexGrow: 0 },
  tabBar: { paddingHorizontal: 16, paddingBottom: 2 },
  tabItem: { marginRight: 24, paddingBottom: 10, alignItems: "center" },
  tabTxt: { fontSize: 12, fontWeight: "600", color: MUTED, letterSpacing: 1 },
  tabTxtActive: { color: DARK, fontWeight: "800" },
  tabUnderline: { position: "absolute", bottom: 0, left: 0, right: 0, height: 2, backgroundColor: DARK, borderRadius: 2 },
  subScrollWrap: { flexGrow: 0 },
  subScroll: { paddingHorizontal: 16, gap: 8, paddingVertical: 8, alignItems: "center" },
  subChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER },
  subChipActive: { backgroundColor: DARK, borderColor: DARK },
  subChipTxt: { fontSize: 10, fontWeight: "700", color: MUTED, letterSpacing: 1 },
  subChipTxtActive: { color: SURFACE },
  divider: { height: 1, backgroundColor: BORDER },
  grid: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 36 },
  row: { justifyContent: "space-between", marginBottom: 14 },
  card: { backgroundColor: SURFACE, borderRadius: 14, width: "48.5%", overflow: "hidden", shadowColor: DARK, shadowOpacity: 0.07, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  img: { width: "100%", height: 150 },
  imgEmpty: { width: "100%", height: 150, backgroundColor: CREAM, justifyContent: "center", alignItems: "center" },
  imgEmptyTxt: { color: MUTED, fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  badge: { position: "absolute", top: 8, right: 8, backgroundColor: "#3D8C5F", paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  badgeOos: { backgroundColor: "#C0392B" },
  badgeTxt: { color: SURFACE, fontSize: 8, fontWeight: "800", letterSpacing: 0.5 },
  cardInfo: { padding: 10 },
  pName: { fontSize: 13, fontWeight: "700", color: DARK, lineHeight: 18 },
  pMeta: { fontSize: 10, color: MUTED, marginTop: 2, textTransform: "uppercase", letterSpacing: 0.8 },
  pPrice: { fontSize: 14, fontWeight: "800", color: DARK, marginTop: 6 },
  adminBox: { paddingHorizontal: 10, paddingBottom: 10, gap: 6 },
  stockRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: CREAM, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  sqBtn: { width: 28, height: 28, justifyContent: "center", alignItems: "center" },
  sqBtnTxt: { fontSize: 18, fontWeight: "600", color: DARK },
  stockNum: { fontSize: 14, fontWeight: "700", color: DARK, minWidth: 24, textAlign: "center" },
  actionRow: { flexDirection: "row", gap: 6 },
  editBtn: { flex: 1, paddingVertical: 7, borderRadius: 8, borderWidth: 1.5, borderColor: BORDER, alignItems: "center" },
  editTxt: { fontSize: 10, fontWeight: "800", color: DARK, letterSpacing: 0.5 },
  delBtn: { flex: 1, paddingVertical: 7, borderRadius: 8, backgroundColor: "#FDECEA", alignItems: "center" },
  delTxt: { fontSize: 10, fontWeight: "800", color: "#C0392B", letterSpacing: 0.5 },
  userBox: { paddingHorizontal: 10, paddingBottom: 10 },
  cartBtn: { backgroundColor: DARK, borderRadius: 8, paddingVertical: 9, alignItems: "center" },
  cartBtnOff: { backgroundColor: MUTED },
  cartTxt: { color: SURFACE, fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 6 },
  emptyIcon: { fontSize: 40, marginBottom: 6 },
  emptyTxt: { fontSize: 16, fontWeight: "800", color: DARK, letterSpacing: 0.5 },
  emptySub: { fontSize: 13, color: MUTED },
  overlay: { flex: 1, backgroundColor: "rgba(26,26,26,0.45)", justifyContent: "flex-end" },
  sheetScroll: { flexGrow: 1, justifyContent: "flex-end" },
  sheet: { backgroundColor: SURFACE, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 14 },
  sheetHandle: { width: 40, height: 4, backgroundColor: BORDER, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  sheetTitle: { fontSize: 16, fontWeight: "800", color: DARK, letterSpacing: 1.5 },
  input: { borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: DARK, backgroundColor: LIGHT },
  fieldLabel: { fontSize: 10, fontWeight: "800", color: MUTED, textTransform: "uppercase", letterSpacing: 1.5 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: CREAM, borderWidth: 1, borderColor: BORDER },
  chipOn: { backgroundColor: DARK, borderColor: DARK },
  chipTxt: { fontSize: 11, fontWeight: "700", color: MUTED, letterSpacing: 0.5 },
  chipTxtOn: { color: SURFACE },
  sheetBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: { flex: 1, borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  cancelTxt: { color: DARK, fontWeight: "700", letterSpacing: 0.5 },
  saveBtn: { flex: 2, backgroundColor: DARK, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  saveTxt: { color: SURFACE, fontWeight: "800", fontSize: 13, letterSpacing: 1 },
  imgPickerBtn: { borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, overflow: "hidden" },
  imgPreview: { width: "100%", height: 160 },
  imgPickerEmpty: { height: 110, justifyContent: "center", alignItems: "center", backgroundColor: CREAM, gap: 8 },
  imgPickerIcon: { fontSize: 28 },
  imgPickerTxt: { fontSize: 12, color: MUTED, fontWeight: "700", letterSpacing: 0.5 },
  imgClearTxt: { fontSize: 11, color: "#C0392B", fontWeight: "700", textAlign: "right", marginTop: -6, letterSpacing: 0.3 },
});