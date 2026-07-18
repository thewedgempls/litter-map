// Firebase backend pointed at the local emulator suite.
// Run `npm run dev` in backend/ first (starts Firestore on :8080, Auth on :9099).
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC5QZloHmVaB0wMSZyI8HZR5DaEuOFfWCs",
  authDomain: "litter-map-69921.firebaseapp.com",
  projectId: "litter-map-69921",
  storageBucket: "litter-map-69921.firebasestorage.app",
  messagingSenderId: "571285630878",
  appId: "1:571285630878:web:ca8b0ad556ca70a936b08f"
};

let _fs = null;

// db.add() writes to Firestore and returns null; the onSnapshot listener renders the marker.
var db = (() => {
  let _cache = [];
  const col = () => _fs.collection('reports');
  const ts = ms => firebase.firestore.Timestamp.fromMillis(ms);
  return {
    _setCache: data => { _cache = data; },
    getAll: () => [..._cache],
    add: ({id: _, ...data}) => { col().add({latitude: data.latitude, longitude: data.longitude, timestamp: ts(data.timestamp), cleanedAt: null}); return null; },
    update: (id, p) => { const patch = {...p}; if (typeof patch.timestamp === 'number') patch.timestamp = ts(patch.timestamp); return col().doc(id).update(patch); },
    markCleaned: id => col().doc(id).update({cleanedAt: firebase.firestore.Timestamp.now()}),
    markCleanedMany: ids => { const b = _fs.batch(), now = firebase.firestore.Timestamp.now(); ids.forEach(id => b.update(col().doc(id), {cleanedAt: now})); return b.commit(); },
  };
})();

function initBackend() {
  firebase.initializeApp(FIREBASE_CONFIG);
  _fs = firebase.firestore();
  _fs.useEmulator('localhost', 8080);
  firebase.auth().useEmulator('http://localhost:9099');
  firebase.auth().signInAnonymously().catch(() => {});
  firebase.auth().onAuthStateChanged(user => {
    if (user) {
      const cutoff = firebase.firestore.Timestamp.fromMillis(Date.now() - CFG.maxAgeMs);
      _fs.collection('reports')
        .where('timestamp', '>', cutoff)
        .where('cleanedAt', '==', null)
        .onSnapshot(handleFirestoreSnapshot);
    }
  });
}
