// ─────────────────────────────────────────────────────────────
//  UrbanThread — CartContext.js
//  Location: frontend/context/CartContext.js
//  Merged from both branches — Firebase-backed cart with
//  quantity management, clearCart, and useCart hook
// ─────────────────────────────────────────────────────────────

import React, { createContext, useState, useEffect, useContext } from "react";
import {
  collection, addDoc, getDocs,
  deleteDoc, doc, updateDoc,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // ── Load cart from Firebase on mount ──────────────────────
  useEffect(() => { fetchCartItems(); }, []);

  const fetchCartItems = async () => {
    try {
      const snap = await getDocs(collection(db, "cart"));
      const items = snap.docs.map(d => ({ firebaseId: d.id, ...d.data() }));
      setCartItems(items);
    } catch (e) { console.log("fetchCartItems error:", e); }
  };

  // ── Add to cart (increments qty if already exists) ────────
  const addToCart = async (item) => {
    try {
      const existing = cartItems.find(c => c.id === item.id);
      if (existing) {
        await updateQuantity(existing.firebaseId, existing.quantity + 1);
        return;
      }
      const docRef = await addDoc(collection(db, "cart"), { ...item, quantity: 1 });
      setCartItems(prev => [...prev, { firebaseId: docRef.id, ...item, quantity: 1 }]);
    } catch (e) { console.log("addToCart error:", e); }
  };

  // ── Update quantity ────────────────────────────────────────
  const updateQuantity = async (firebaseId, quantity) => {
    try {
      await updateDoc(doc(db, "cart", firebaseId), { quantity });
      setCartItems(prev =>
        prev.map(item => item.firebaseId === firebaseId ? { ...item, quantity } : item)
      );
    } catch (e) { console.log("updateQuantity error:", e); }
  };

  // ── Remove single item ─────────────────────────────────────
  const removeFromCart = async (firebaseId) => {
    try {
      await deleteDoc(doc(db, "cart", firebaseId));
      setCartItems(prev => prev.filter(item => item.firebaseId !== firebaseId));
    } catch (e) { console.log("removeFromCart error:", e); }
  };

  // ── Clear entire cart ──────────────────────────────────────
  const clearCart = async () => {
    try {
      await Promise.all(cartItems.map(item => deleteDoc(doc(db, "cart", item.firebaseId))));
      setCartItems([]);
    } catch (e) { console.log("clearCart error:", e); }
  };

  // ── Derived values ─────────────────────────────────────────
  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      fetchCartItems,
      clearCart,
      cartCount,
      cartTotal,
    }}>
      {children}
    </CartContext.Provider>
  );
};

// ── Hook ───────────────────────────────────────────────────────
export const useCart = () => useContext(CartContext);