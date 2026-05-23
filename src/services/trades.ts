import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  serverTimestamp,
  type Timestamp
} from 'firebase/firestore';
import { db as firestoreDb, auth } from './firebase';
import { db as localDb } from './localDb';
import { Trade } from '../types';
import { handleFirestoreError, OperationType } from './error-handler';

const TRADES_COLLECTION = 'trades';

export const tradeService = {
  async getTrades(): Promise<Trade[]> {
    // If authenticated, try Firebase
    if (auth.currentUser) {
      try {
        const q = query(
          collection(firestoreDb, TRADES_COLLECTION),
          where('userId', '==', auth.currentUser.uid),
          orderBy('createdAt', 'desc')
        );
        
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Trade[];
      } catch (error) {
        console.error('Firebase trades fetch failed, falling back to local', error);
        // Fall through to local
      }
    }
    
    // Local fallback
    const locals = await localDb.trades.orderBy('createdAt').reverse().toArray();
    return locals.map(t => ({
      ...t,
      id: t.id?.toString() || Math.random().toString(),
    })) as Trade[];
  },

  subscribeTrades(callback: (trades: Trade[]) => void): () => void {
    if (auth.currentUser) {
      const q = query(
        collection(firestoreDb, TRADES_COLLECTION),
        where('userId', '==', auth.currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const trades = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Trade[];
        callback(trades);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, TRADES_COLLECTION);
      });
      
      return unsubscribe;
    } else {
      // For local fallback, perform immediately and return a dummy unsubscribe
      let active = true;
      const loadLocals = async () => {
        try {
          const locals = await localDb.trades.orderBy('createdAt').reverse().toArray();
          if (active) {
            callback(locals.map(t => ({
              ...t,
              id: t.id?.toString() || Math.random().toString(),
            })) as Trade[]);
          }
        } catch (err) {
          console.error('Local trades subscription failed', err);
        }
      };
      loadLocals();
      return () => {
        active = false;
      };
    }
  },

  async addTrade(tradeData: Omit<Trade, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const timestamp = Date.now();
    
    // Try Local first (always keep a local copy for reliability)
    const localId = await localDb.trades.add({
      ...tradeData,
      createdAt: timestamp,
      amount: tradeData.amount || 0,
      images: tradeData.images || [],
    } as any);

    // If authenticated, try Firebase
    if (auth.currentUser) {
      try {
        const docRef = await addDoc(collection(firestoreDb, TRADES_COLLECTION), {
          ...tradeData,
          userId: auth.currentUser.uid,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
        return docRef.id;
      } catch (error) {
        console.error('Firebase save failed', error);
      }
    }
    
    return localId.toString();
  },

  async updateTrade(tradeId: string, tradeData: Partial<Trade>): Promise<void> {
    const timestamp = Date.now();
    
    // Update local
    const numericId = parseInt(tradeId);
    if (!isNaN(numericId)) {
      const { id, ...updateData } = tradeData;
      await localDb.trades.update(numericId, updateData as any);
    }

    // Update Firebase if authenticated
    if (auth.currentUser) {
      const path = `${TRADES_COLLECTION}/${tradeId}`;
      try {
        const tradeRef = doc(firestoreDb, TRADES_COLLECTION, tradeId);
        await updateDoc(tradeRef, {
          ...tradeData,
          updatedAt: timestamp,
        });
      } catch (error) {
        console.error('Firebase update failed', error);
      }
    }
  },

  async deleteTrade(tradeId: string): Promise<void> {
    // Delete local
    const numericId = parseInt(tradeId);
    if (!isNaN(numericId)) {
      await localDb.trades.delete(numericId);
    }

    // Delete Firebase
    if (auth.currentUser) {
      const path = `${TRADES_COLLECTION}/${tradeId}`;
      try {
        const tradeRef = doc(firestoreDb, TRADES_COLLECTION, tradeId);
        await deleteDoc(tradeRef);
      } catch (error) {
        console.error('Firebase delete failed', error);
      }
    }
  }
};
