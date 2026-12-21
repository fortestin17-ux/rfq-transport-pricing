// Copy to config.js (same folder as index.html) and fill in.
window.RFQ_CONFIG = {
  // Login and access control (optional). Without it, the local demo accounts in the README are used.
  supabase: { supabaseUrl: 'https://YOUR-PROJECT.supabase.co', supabaseAnonKey: 'YOUR-ANON-KEY' },
  // Price data store (required): your Firebase web-app config. Price data lives in Firestore.
  firebase: {
    apiKey: '', authDomain: '', projectId: '', storageBucket: '', messagingSenderId: '', appId: ''
  }
};
