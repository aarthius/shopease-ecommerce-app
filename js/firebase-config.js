const firebaseConfig = {
  apiKey: "AIzaSyDAbonLPEYE3uOMSTkU-lFZoMV7gOqfmxk",
  authDomain: "my-ecommerce-app-5f049.firebaseapp.com",
  projectId: "my-ecommerce-app-5f049",
  storageBucket: "my-ecommerce-app-5f049.firebasestorage.app",
  messagingSenderId: "384332458655",
  appId: "1:384332458655:web:4125ed1c22f1799352d0aa"
};
firebase.initializeApp(firebaseConfig);
const auth=firebase.auth();
const db=firebase.firestore();