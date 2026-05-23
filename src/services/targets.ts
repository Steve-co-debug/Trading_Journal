import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
} from 'firebase/firestore';
import { db as firestoreDb, auth } from './firebase';
import { db as localDb } from './localDb';
import { handleFirestoreError, OperationType } from './error-handler';

const TARGETS_COLLECTION = 'targets';

export const targetService = {
  async getTargets(): Promise<any[]> {
    if (auth.currentUser) {
      try {
        const q = query(
          collection(firestoreDb, TARGETS_COLLECTION),
          where('userId', '==', auth.currentUser.uid)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (error) {
        console.error('Firebase targets fetch failed', error);
      }
    }
    
    const locals = await localDb.targets.toArray();
    return locals.map(t => ({ ...t, id: t.id?.toString() }));
  },

  subscribeTargets(callback: (targets: any[]) => void): () => void {
    if (auth.currentUser) {
      const q = query(
        collection(firestoreDb, TARGETS_COLLECTION),
        where('userId', '==', auth.currentUser.uid)
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const targets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(targets);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, TARGETS_COLLECTION);
      });
      
      return unsubscribe;
    } else {
      let active = true;
      const loadLocals = async () => {
        try {
          const locals = await localDb.targets.toArray();
          if (active) {
            callback(locals.map(t => ({ ...t, id: t.id?.toString() })));
          }
        } catch (err) {
          console.error('Local targets subscription failed', err);
        }
      };
      loadLocals();
      return () => {
        active = false;
      };
    }
  },

  async addTarget(targetData: { type: string; month: string; amount: number; savedAmount?: number }): Promise<string> {
    const timestamp = Date.now();
    const preparedData = {
      ...targetData,
      savedAmount: targetData.savedAmount ?? 0,
    };
    
    // Local first
    const localId = await localDb.targets.add({
      ...preparedData,
      type: targetData.type as any,
    } as any);

    if (auth.currentUser) {
      try {
        const docRef = await addDoc(collection(firestoreDb, TARGETS_COLLECTION), {
          ...preparedData,
          userId: auth.currentUser.uid,
          createdAt: timestamp,
        });
        return docRef.id;
      } catch (error) {
        console.error('Firebase target save failed', error);
      }
    }
    
    return localId.toString();
  },

  async updateTargetSavedAmount(targetId: string, savedAmount: number): Promise<void> {
    const isLocalId = !isNaN(Number(targetId));
    
    // Update locally first
    try {
      const idNum = Number(targetId);
      if (!isNaN(idNum)) {
        await localDb.targets.update(idNum, { savedAmount });
      }
    } catch (err) {
      console.warn('Local database target update skipped or failed', err);
    }

    // Update Firebase
    if (auth.currentUser && !isLocalId) {
      try {
        const docRef = doc(firestoreDb, TARGETS_COLLECTION, targetId);
        await updateDoc(docRef, {
          savedAmount
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${TARGETS_COLLECTION}/${targetId}`);
      }
    }
  }
};
