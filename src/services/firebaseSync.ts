import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signOut,
  Unsubscribe,
} from 'firebase/auth';
import {
  Database,
  DataSnapshot,
  getDatabase,
  off,
  onChildAdded,
  ref,
  remove,
  update,
} from 'firebase/database';
import { FRESHLY_FIREBASE_CONFIG } from '../data/menuData';
import { CartLine, Currency, FxRates, Order } from '../types/pos';
import { freshlyToEGP, toEnglishDigits } from '../utils/posUtils';

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Database | null = null;

export function getFreshlyFirebase(): { app: FirebaseApp; auth: Auth; db: Database } {
  if (!appInstance) {
    appInstance = getApps().length ? getApps()[0] : initializeApp(FRESHLY_FIREBASE_CONFIG);
  }
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }
  if (!dbInstance) {
    dbInstance = getDatabase(appInstance);
  }
  return { app: appInstance, auth: authInstance, db: dbInstance };
}

export function subscribeFirebaseAuthAndOrders(callbacks: {
  onStatus: (message: string, good?: boolean) => void;
  onOrderReceived: (order: Order) => void;
  getFx: () => FxRates;
}): () => void {
  const { auth, db } = getFreshlyFirebase();
  let ordersUnsub: Unsubscribe | null = null;

  const stopListener = () => {
    if (ordersUnsub) {
      ordersUnsub();
      ordersUnsub = null;
    }
    try {
      off(ref(db, 'pendingOrders'));
    } catch {
      // ignore
    }
  };

  const authUnsub = onIdTokenChanged(
    auth,
    (user) => {
      stopListener();
      if (!user) {
        callbacks.onStatus('لم يتم تسجيل الدخول إلى حساب استقبال الطلبات.', false);
        return;
      }

      const pendingRef = ref(db, 'pendingOrders');
      ordersUnsub = onChildAdded(
        pendingRef,
        (snapshot: DataSnapshot) => {
          const remote = snapshot.val() as Record<string, unknown> | null;
          if (!remote || remote.source !== 'freshly-public-menu' || String(remote.status || 'pending') === 'delivered') {
            return;
          }
          const id = String(remote.id || snapshot.key || '');
          if (!id) return;

          const fx = callbacks.getFx();
          const rawCart = Array.isArray(remote.cart)
            ? remote.cart
            : Object.values((remote.cart as Record<string, unknown>) || {});

          const items: CartLine[] = rawCart.map((rawItem) => {
            const item = (rawItem || {}) as Record<string, unknown>;
            const qty = Math.max(1, Number(toEnglishDigits(item.qty) || 1));
            const unitPrice = Number(
              toEnglishDigits(
                item.unitPrice !== undefined
                  ? item.unitPrice
                  : item.priceEGP !== undefined
                    ? item.priceEGP
                    : item.price || 0
              )
            );
            const currency: Currency = ['EGP', 'USD', 'EUR'].includes(String(item.currency))
              ? (item.currency as Currency)
              : 'EGP';
            const priceEGP =
              item.priceEGP !== undefined
                ? Number(toEnglishDigits(item.priceEGP))
                : freshlyToEGP(unitPrice, currency, fx);

            return {
              itemId: String(item.itemId || item.id || ''),
              name: String(item.name || 'صنف من المنيو'),
              qty,
              currency,
              unitPrice,
              priceEGP,
              size: String(item.size || 'كبير'),
              sugar: String(item.sugar || 'عادي'),
              ice: String(item.ice || 'وسط'),
              note: String(item.note || ''),
            };
          });

          const totalEGP = Number(
            toEnglishDigits(
              remote.totalEGP !== undefined
                ? remote.totalEGP
                : remote.total !== undefined
                  ? remote.total
                  : items.reduce((sum, it) => sum + Number(it.priceEGP || 0) * Number(it.qty || 1), 0)
            )
          );
          const createdAt = String(remote.createdAt || new Date().toISOString());

          const order: Order = {
            id,
            createdAt,
            dateStr: toEnglishDigits(String(remote.date || createdAt.slice(0, 10))),
            timeStr: toEnglishDigits(
              String(
                remote.time ||
                  new Date(createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
              )
            ),
            room: String(remote.customer || remote.customerName || 'طلب من منيو QR'),
            note: [
              remote.note ? String(remote.note) : '',
              remote.customerPhone ? 'هاتف: ' + toEnglishDigits(remote.customerPhone) : '',
            ]
              .filter(Boolean)
              .join(' · '),
            payMethod: String(remote.payMethod || 'cash'),
            status: 'pending',
            totalEGP,
            totalByCurrency: { EGP: totalEGP, USD: 0, EUR: 0 },
            items,
            source: 'freshly-public-menu',
          };

          callbacks.onOrderReceived(order);
        },
        (error) => {
          stopListener();
          callbacks.onStatus(
            `رفضت قاعدة البيانات القراءة: ${error.message} — راجع قواعد Realtime Database وحساب Firebase.`,
            false
          );
        }
      );

      callbacks.onStatus(`متصل (${user.email || ''}) — في انتظار طلبات المنيو.`, true);
    },
    (error) => {
      stopListener();
      callbacks.onStatus(`تعذر التحقق من الحساب: ${error.message}`, false);
    }
  );

  return () => {
    stopListener();
    authUnsub();
  };
}

export async function connectFirebaseSync(email: string, password: string): Promise<void> {
  const { auth } = getFreshlyFirebase();
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function disconnectFirebaseSync(): Promise<void> {
  const { auth } = getFreshlyFirebase();
  await signOut(auth);
}

export async function finishFirebaseMenuOrder(
  order: Order,
  finalStatus: 'paid' | 'cancelled'
): Promise<string | null> {
  if (!String(order.id || '').startsWith('WEB-')) return null;
  const { auth, db } = getFreshlyFirebase();
  if (!auth.currentUser) return null;
  const id = String(order.id);
  const now = new Date().toISOString();
  const trackingStatus = finalStatus === 'paid' ? 'delivered' : 'cancelled';
  await update(ref(db, `orderTracking/${id}`), {
    status: trackingStatus,
    updatedAt: now,
    updatedBy: auth.currentUser.email || '',
  });
  await remove(ref(db, `pendingOrders/${id}`));
  return `تم تحديث حالة طلب المنيو ${id}`;
}
