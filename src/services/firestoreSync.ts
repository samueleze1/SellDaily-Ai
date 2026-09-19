import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  query,
  where,
  Unsubscribe,
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { Product, Sale, Customer, BusinessProfile } from '../types';

/**
 * Firestore Service Layer for SellDaily AI
 * Connected to project: selldaily-ai (Firestore Enterprise DB)
 */

export const firestoreSync = {
  // Retrieve merchant business profile from /users/{userId}
  async getUserProfile(userId: string): Promise<BusinessProfile | null> {
    const path = `users/${userId}`;
    if (!userId) return null;
    try {
      const userRef = doc(db, 'users', userId);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        const data = snapshot.data();
        return {
          id: userId,
          ownerId: userId,
          name: data.businessName || data.name || 'SellDaily Store',
          ownerName: data.name || data.ownerName || 'Merchant',
          category: data.category || 'General Retail',
          description: data.description || 'Manage sales, inventory, and WhatsApp receipts with SellDaily AI.',
          phone: data.phone || '',
          whatsappNumber: data.whatsappNumber || '',
          email: data.email || '',
          location: data.location || 'Lagos, Nigeria',
          currency: data.currency || '₦',
          currencyCode: data.currencyCode || 'NGN',
          logo: data.logo || 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=300&auto=format&fit=crop&q=80',
          instagramHandle: data.instagramHandle || '',
          facebookPage: data.facebookPage || '',
          storeSlug: data.storeSlug || `store-${userId.slice(0, 8)}`,
          createdAt: data.createdAt || new Date().toISOString(),
        };
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return null;
    }
  },

  // Subscribe to real-time updates of merchant business profile
  subscribeUserProfile(userId: string, onUpdate: (profile: BusinessProfile | null) => void): Unsubscribe {
    const path = `users/${userId}`;
    if (!userId) return () => {};
    try {
      const userRef = doc(db, 'users', userId);
      return onSnapshot(
        userRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            onUpdate({
              id: userId,
              ownerId: userId,
              name: data.businessName || data.name || 'SellDaily Store',
              ownerName: data.name || data.ownerName || 'Merchant',
              category: data.category || 'General Retail',
              description: data.description || 'Manage sales, inventory, and WhatsApp receipts with SellDaily AI.',
              phone: data.phone || '',
              whatsappNumber: data.whatsappNumber || '',
              email: data.email || '',
              location: data.location || 'Lagos, Nigeria',
              currency: data.currency || '₦',
              currencyCode: data.currencyCode || 'NGN',
              logo: data.logo || 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=300&auto=format&fit=crop&q=80',
              instagramHandle: data.instagramHandle || '',
              facebookPage: data.facebookPage || '',
              storeSlug: data.storeSlug || `store-${userId.slice(0, 8)}`,
              createdAt: data.createdAt || new Date().toISOString(),
            });
          } else {
            onUpdate(null);
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, path);
        }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return () => {};
    }
  },

  // Save or update merchant business profile in /users/{userId}
  async saveUserProfile(userId: string, profile: Partial<BusinessProfile>): Promise<void> {
    const path = `users/${userId}`;
    try {
      const userRef = doc(db, 'users', userId);
      const snapshot = await getDoc(userRef);
      const dataToSave = {
        id: userId,
        email: profile.email || auth.currentUser?.email || '',
        name: profile.ownerName || auth.currentUser?.displayName || 'Merchant',
        businessName: profile.name || 'SellDaily Merchant Store',
        phone: profile.phone || '',
        whatsappNumber: profile.whatsappNumber || '',
        location: profile.location || 'Lagos, Nigeria',
        currency: profile.currency || '₦',
        createdAt: snapshot.exists() ? snapshot.data()?.createdAt || new Date().toISOString() : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(userRef, dataToSave, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // Subscribe to real-time products for this merchant
  subscribeProducts(userId: string, onUpdate: (products: Product[]) => void): Unsubscribe {
    const path = 'products';
    if (!userId) return () => {};
    try {
      const q = query(collection(db, path), where('ownerId', '==', userId));
      return onSnapshot(
        q,
        (snapshot) => {
          const items: Product[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            items.push({
              id: docSnap.id,
              businessId: data.businessId || 'biz_01',
              name: data.name,
              description: data.description || '',
              category: data.category || 'General',
              price: Number(data.price) || 0,
              costPrice: Number(data.costPrice) || 0,
              stock: Number(data.stock) || 0,
              lowStockThreshold: Number(data.lowStockThreshold) || 5,
              image: data.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80',
              sku: data.sku || `SKU-${Date.now()}`,
              status: Number(data.stock) <= 0 ? 'out_of_stock' : Number(data.stock) <= (data.lowStockThreshold || 5) ? 'low_stock' : 'in_stock',
              createdAt: data.createdAt || new Date().toISOString(),
            });
          });
          onUpdate(items);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return () => {};
    }
  },

  // Add Product
  async addProduct(userId: string, product: Omit<Product, 'id' | 'businessId' | 'createdAt' | 'status'>): Promise<string> {
    const docId = `prod_${Date.now()}`;
    const path = `products/${docId}`;
    try {
      const docRef = doc(db, 'products', docId);
      await setDoc(docRef, {
        id: docId,
        ownerId: userId,
        businessId: 'biz_01',
        name: product.name,
        description: product.description || '',
        category: product.category || 'General',
        price: Number(product.price),
        costPrice: Number(product.costPrice) || 0,
        stock: Number(product.stock),
        lowStockThreshold: Number(product.lowStockThreshold) || 5,
        image: product.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80',
        sku: product.sku || `SKU-${Date.now()}`,
        status: Number(product.stock) <= 0 ? 'out_of_stock' : Number(product.stock) <= 5 ? 'low_stock' : 'in_stock',
        createdAt: new Date().toISOString(),
      });
      return docId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  },

  // Delete Product
  async deleteProduct(productId: string): Promise<void> {
    const path = `products/${productId}`;
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Update Product
  async updateProduct(productId: string, updates: Partial<Product>): Promise<void> {
    const path = `products/${productId}`;
    try {
      const docRef = doc(db, 'products', productId);
      await updateDoc(docRef, { ...updates });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // Subscribe to real-time sales
  subscribeSales(userId: string, onUpdate: (sales: Sale[]) => void): Unsubscribe {
    const path = 'sales';
    if (!userId) return () => {};
    try {
      const q = query(collection(db, path), where('ownerId', '==', userId));
      return onSnapshot(
        q,
        (snapshot) => {
          const items: Sale[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            items.push({
              id: docSnap.id,
              businessId: data.businessId || 'biz_01',
              customerId: data.customerId || '',
              customerName: data.customerName || 'Walk-in Customer',
              customerPhone: data.customerPhone || '',
              items: data.items || [],
              quantity: Number(data.quantity) || 1,
              sellingPrice: Number(data.sellingPrice) || 0,
              costPrice: Number(data.costPrice) || 0,
              profit: Number(data.profit) || 0,
              paymentMethod: data.paymentMethod || 'bank_transfer',
              status: data.status || 'completed',
              receiptNumber: data.receiptNumber || `REC-${Date.now()}`,
              createdAt: data.createdAt || new Date().toISOString(),
            });
          });
          onUpdate(items);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return () => {};
    }
  },

  // Add Sale
  async addSale(userId: string, sale: Omit<Sale, 'id' | 'businessId'>): Promise<string> {
    const docId = `sale_${Date.now()}`;
    const path = `sales/${docId}`;
    try {
      const docRef = doc(db, 'sales', docId);
      await setDoc(docRef, {
        id: docId,
        ownerId: userId,
        businessId: 'biz_01',
        customerId: sale.customerId || '',
        customerName: sale.customerName,
        customerPhone: sale.customerPhone || '',
        items: sale.items || [],
        quantity: Number(sale.quantity) || 1,
        sellingPrice: Number(sale.sellingPrice),
        costPrice: Number(sale.costPrice) || 0,
        profit: Number(sale.profit) || 0,
        paymentMethod: sale.paymentMethod,
        status: sale.status,
        receiptNumber: sale.receiptNumber,
        createdAt: sale.createdAt || new Date().toISOString(),
      });
      return docId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  },

  // Update Sale
  async updateSale(saleId: string, updates: Partial<Sale>): Promise<void> {
    const path = `sales/${saleId}`;
    try {
      const docRef = doc(db, 'sales', saleId);
      await updateDoc(docRef, { ...updates });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // Delete Sale
  async deleteSale(saleId: string): Promise<void> {
    const path = `sales/${saleId}`;
    try {
      await deleteDoc(doc(db, 'sales', saleId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Subscribe to real-time customers
  subscribeCustomers(userId: string, onUpdate: (customers: Customer[]) => void): Unsubscribe {
    const path = 'customers';
    if (!userId) return () => {};
    try {
      const q = query(collection(db, path), where('ownerId', '==', userId));
      return onSnapshot(
        q,
        (snapshot) => {
          const items: Customer[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            items.push({
              id: docSnap.id,
              businessId: data.businessId || 'biz_01',
              name: data.name,
              phone: data.phone,
              email: data.email || '',
              location: data.location || 'Lagos',
              notes: data.notes || '',
              totalPurchases: Number(data.totalPurchases) || 0,
              orderCount: Number(data.orderCount) || 1,
              lastPurchaseDate: data.lastPurchaseDate || new Date().toISOString(),
              needsFollowUp: !!data.needsFollowUp,
              createdAt: data.createdAt || new Date().toISOString(),
            });
          });
          onUpdate(items);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return () => {};
    }
  },

  // Add Customer
  async addCustomer(userId: string, customer: Omit<Customer, 'id' | 'businessId' | 'createdAt'>): Promise<string> {
    const docId = `cust_${Date.now()}`;
    const path = `customers/${docId}`;
    try {
      const docRef = doc(db, 'customers', docId);
      await setDoc(docRef, {
        id: docId,
        ownerId: userId,
        businessId: 'biz_01',
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        location: customer.location || 'Lagos',
        notes: customer.notes || '',
        totalPurchases: Number(customer.totalPurchases) || 0,
        orderCount: Number(customer.orderCount) || 1,
        lastPurchaseDate: customer.lastPurchaseDate || new Date().toISOString(),
        needsFollowUp: !!customer.needsFollowUp,
        createdAt: new Date().toISOString(),
      });
      return docId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  },

  // Update Customer
  async updateCustomer(customerId: string, updates: Partial<Customer>): Promise<void> {
    const path = `customers/${customerId}`;
    try {
      const docRef = doc(db, 'customers', customerId);
      await updateDoc(docRef, { ...updates });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // Delete Customer
  async deleteCustomer(customerId: string): Promise<void> {
    const path = `customers/${customerId}`;
    try {
      await deleteDoc(doc(db, 'customers', customerId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
};
