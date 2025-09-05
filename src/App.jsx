import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, collection, onSnapshot, addDoc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore';

// Define the global variables
const __app_id = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
const __firebase_config = typeof window.__firebase_config !== 'undefined' ? JSON.parse(window.__firebase_config) : null;
const __initial_auth_token = typeof window.__initial_auth_token !== 'undefined' ? window.__initial_auth_token : undefined;

// Icon components for a cleaner UI
const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125h9.75a1.125 1.125 0 0 0 1.125-1.125V9.75M8.25 21.75h9.75a1.125 1.125 0 0 0 1.125-1.125v-9.75m-6.75 6.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
  </svg>
);
const UserGroupIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.75a.75.75 0 0 0 .75-.75v-1.25a.75.75 0 0 0-.75-.75h-2.5a.75.75 0 0 0-.75.75v1.25a.75.75 0 0 0 .75.75h2.5ZM18.75 2.25a.75.75 0 0 0-.75.75v1.25a.75.75 0 0 0 .75.75h2.5a.75.75 0 0 0 .75-.75V3a.75.75 0 0 0-.75-.75h-2.5ZM5.25 2.25a.75.75 0 0 0-.75.75v1.25a.75.75 0 0 0 .75.75h2.5a.75.75 0 0 0 .75-.75V3a.75.75 0 0 0-.75-.75h-2.5ZM5.25 18.75a.75.75 0 0 0-.75-.75v1.25a.75.75 0 0 0 .75.75h2.5a.75.75 0 0 0 .75-.75v-1.25a.75.75 0 0 0-.75-.75h-2.5Z" />
  </svg>
);
const CurrencyDollarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818 9.09-2.536M12 6h.008v.008H12ZM12 6a3 3 0 1 1 0-6 3 3 0 0 1 0 6ZM12 18h.008v.008H12Zm0 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
  </svg>
);
const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063 1.063l-.02.041m0 0a.75.75 0 1 0 1.063 1.063l-.02-.041Zm-9.001 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm0 0c0-1.875 1.5-3.375 3.375-3.375S11.25 9.375 11.25 11.25m-9.001-3.375c-.938 0-1.688.75-1.688 1.688v-.001a1.688 1.688 0 0 0 1.688 1.688M18.375 11.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm0 0c0-1.875-1.5-3.375-3.375-3.375S11.25 9.375 11.25 11.25m-9.001-3.375c-.938 0-1.688.75-1.688 1.688v-.001a1.688 1.688 0 0 0 1.688 1.688M18.375 11.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm0 0c0-1.875-1.5-3.375-3.375-3.375S11.25 9.375 11.25 11.25m-9.001-3.375c-.938 0-1.688.75-1.688 1.688v-.001a1.688 1.688 0 0 0 1.688 1.688m12.375-7.5a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z" />
  </svg>
);
const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-blue-600">
    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.61.865a.75.75 0 0 1-.926-.264L2.091 17.84a4.5 4.5 0 0 1 1.13-1.897l8.455-8.455Z" />
  </svg>
);
const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-red-600">
    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0-.352-9m-4.468-9.052a2 2 0 0 0-1.53.844A2 2 0 0 0 5.487 4.5h13.026a2 2 0 0 0 1.53-.844A2 2 0 0 0 18.513 3.5h-13.026Z" />
  </svg>
);
const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

// Transaction Form component for adding and editing
const TransactionForm = ({ transaction, onSave, onCancel, loading }) => {
  const [amount, setAmount] = useState(transaction?.amount || '');
  const [type, setType] = useState(transaction?.type || 'expense');
  const [category, setCategory] = useState(transaction?.category || '');
  const [description, setDescription] = useState(transaction?.description || '');
  const [showSuccess, setShowSuccess] = useState(false);
  const recentTransactionsRef = useRef(null);

  const categories = ['Food', 'Utilities', 'Rent', 'Salary', 'Groceries', 'Entertainment', 'Transportation', 'Other'];
  const isEditing = !!transaction;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await onSave({ amount: parseFloat(amount), type, category, description });
    if (success) {
      setAmount('');
      setType('expense');
      setCategory('');
      setDescription('');
      if (!isEditing) {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
      if (recentTransactionsRef.current) {
        recentTransactionsRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
        <input
          type="number"
          id="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 bg-gray-50 border-2 text-gray-900"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
        <div className="flex items-center space-x-4 mt-2">
          <label className="inline-flex items-center">
            <input
              type="radio"
              checked={type === 'income'}
              onChange={() => setType('income')}
              className="form-radio text-green-600 rounded-full h-5 w-5"
            />
            <span className="ml-2 text-gray-700">Income</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              checked={type === 'expense'}
              onChange={() => setType('expense')}
              className="form-radio text-red-600 rounded-full h-5 w-5"
            />
            <span className="ml-2 text-gray-700">Expense</span>
          </label>
        </div>
      </div>
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
          className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 bg-gray-50 border-2 text-gray-900"
        >
          <option disabled value="">Select a category</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 bg-gray-50 border-2 text-gray-900"
          rows="3"
        ></textarea>
      </div>
      {showSuccess && (
        <div className="text-center text-green-600 font-medium">Transaction added successfully!</div>
      )}
      <div className="flex justify-end space-x-4 pt-4">
        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 bg-gray-300 text-gray-800 font-bold rounded-full shadow-lg hover:bg-gray-400 transition transform hover:scale-105"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition transform hover:scale-105 disabled:bg-gray-400 disabled:transform-none"
        >
          {loading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Add Transaction')}
        </button>
      </div>
    </form>
  );
};

// Main App component
const App = () => {
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [localTransactions, setLocalTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState('landing');
  const [showModal, setShowModal] = useState(false);
  const [currentTransaction, setCurrentTransaction] = useState(null);
  
  const transactionsRef = useRef(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const isFirebaseAvailable = !!__firebase_config;

  // Computed values for the dashboard
  const dataSource = isFirebaseAvailable ? transactions : localTransactions;
  const totalIncome = dataSource.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0).toFixed(2);
  const totalExpenses = dataSource.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0).toFixed(2);
  const netBalance = (parseFloat(totalIncome) - parseFloat(totalExpenses)).toFixed(2);
  const recentTransactions = [...dataSource].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  // Initialize Firebase and Auth or handle local mode
  useEffect(() => {
    if (isFirebaseAvailable) {
      try {
        const app = initializeApp(__firebase_config);
        const _db = getFirestore(app);
        const _auth = getAuth(app);
        setDb(_db);
        setAuth(_auth);
        const authStateListener = onAuthStateChanged(_auth, async (user) => {
          if (user) {
            setUserId(user.uid);
          } else {
            try {
              if (__initial_auth_token) {
                await signInWithCustomToken(_auth, __initial_auth_token);
              } else {
                await signInAnonymously(_auth);
              }
            } catch (e) {
              console.error("Error during Firebase authentication:", e);
            }
          }
          setIsAuthReady(true);
        });
        return () => authStateListener();
      } catch (e) {
        console.error("Error initializing Firebase:", e);
        setIsAuthReady(true);
      }
    } else {
      setIsAuthReady(true);
    }
  }, [isFirebaseAvailable]);

  // Firestore listener for transactions
  useEffect(() => {
    if (!db || !userId || !isAuthReady) {
      return;
    }
    const transactionsRef = collection(db, `artifacts/${__app_id}/users/${userId}/transactions`);
    const unsubscribe = onSnapshot(transactionsRef, (snapshot) => {
      const fetchedTransactions = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        fetchedTransactions.push({
          id: doc.id,
          ...data,
          date: data.date ? data.date.toDate() : new Date(),
        });
      });
      setTransactions(fetchedTransactions);
    }, (error) => {
      console.error("Error fetching transactions:", error);
    });
    return () => unsubscribe();
  }, [db, userId, isAuthReady]);

  // CRUD Operations
  const handleAddTransaction = async (data) => {
    setLoading(true);
    if (isFirebaseAvailable && userId) {
      try {
        const newTransaction = { ...data, date: Timestamp.now() };
        const transactionsRef = collection(db, `artifacts/${__app_id}/users/${userId}/transactions`);
        await addDoc(transactionsRef, newTransaction);
        transactionsRef.current?.scrollIntoView({ behavior: 'smooth' });
        return true;
      } catch (e) {
        console.error("Error adding document to Firestore: ", e);
        return false;
      } finally {
        setLoading(false);
      }
    } else {
      // In-memory version
      setLocalTransactions(prev => [...prev, { ...data, id: Date.now().toString(), date: new Date() }]);
      setLoading(false);
      return true;
    }
  };

  const handleEditTransaction = async (data) => {
    setLoading(true);
    if (isFirebaseAvailable && userId && currentTransaction) {
      try {
        const transactionRef = doc(db, `artifacts/${__app_id}/users/${userId}/transactions`, currentTransaction.id);
        await updateDoc(transactionRef, data);
      } catch (e) {
        console.error("Error updating document in Firestore:", e);
      } finally {
        setLoading(false);
        setShowModal(false);
        setCurrentTransaction(null);
      }
    } else {
      // In-memory version
      setLocalTransactions(prev => prev.map(t => t.id === currentTransaction.id ? { ...t, ...data } : t));
      setLoading(false);
      setShowModal(false);
      setCurrentTransaction(null);
    }
  };
  
  // Function to delete the transaction after confirmation
  const confirmDelete = async () => {
    if (isFirebaseAvailable && userId && transactionToDelete) {
      try {
        const transactionRef = doc(db, `artifacts/${__app_id}/users/${userId}/transactions`, transactionToDelete);
        await deleteDoc(transactionRef);
      } catch (e) {
        console.error("Error deleting document from Firestore:", e);
      } finally {
        // Reset modal state
        setShowDeleteModal(false);
        setTransactionToDelete(null);
      }
    } else {
      // In-memory version
      setLocalTransactions(prev => prev.filter(t => t.id !== transactionToDelete));
      setShowDeleteModal(false);
      setTransactionToDelete(null);
    }
  };

  // Function to open the custom confirmation modal
  const handleDeleteClick = (id) => {
    setTransactionToDelete(id);
    setShowDeleteModal(true);
  };

  const openEditModal = (transaction) => {
    setCurrentTransaction(transaction);
    setShowModal(true);
  };
  
  // PDF download functionality
  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    const { jsPDF } = window.jspdf;
    const { default: html2canvas } = window.html2canvas;

    const printContent = document.createElement('div');
    printContent.className = 'p-6';
    printContent.innerHTML = `
      <h1 class="text-3xl font-bold mb-4">FinTrack Transactions</h1>
      <p class="text-gray-600 mb-6">Report generated on: ${new Date().toLocaleDateString()}</p>
      <div class="space-y-4">
        ${dataSource.map(t => `
          <div class="p-4 rounded-xl flex items-center justify-between border-2 ${t.type === 'income' ? 'bg-green-50' : 'bg-red-50'}">
            <div class="flex items-center space-x-3">
              <div>
                <p class="font-semibold text-gray-800">${t.description || 'No Description'}</p>
                <p class="text-sm text-gray-500">${new Date(t.date).toLocaleDateString()} &middot; ${t.category}</p>
              </div>
            </div>
            <span class="font-bold text-lg ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}">
              ${t.type === 'income' ? '+' : '-'}${t.amount}
            </span>
          </div>
        `).join('')}
      </div>
    `;

    document.body.appendChild(printContent);
    const canvas = await html2canvas(printContent, { scale: 2 });
    document.body.removeChild(printContent);

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210; 
    const pageHeight = 295;
    const imgHeight = canvas.height * imgWidth / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save('fintrack_transactions.pdf');
    setPdfLoading(false);
  };

  const renderView = () => {
    if (!isAuthReady) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
          <div className="text-xl font-medium text-gray-700 animate-pulse">
            Loading...
          </div>
        </div>
      );
    }
    
    switch (currentPage) {
      case 'dashboard':
        return (
          <div className="bg-white min-h-screen p-4 sm:p-8 font-sans antialiased">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex justify-end space-x-4 mb-4">
                <button onClick={() => setCurrentPage('landing')} className="px-5 py-2 text-white bg-blue-600 rounded-full shadow-md hover:bg-blue-700 transition transform hover:scale-105">
                  Back to the main page
                </button>
              </div>
              <header className="text-center">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-2">My Finances</h1>
                <p className="text-gray-500">A clear view of your financial health.</p>
              </header>
              {!isFirebaseAvailable && (
                <div className="text-center bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-xl relative mb-4" role="alert">
                  <p>Data is being saved locally and will be lost on refresh. To enable permanent storage, please provide your Firebase configuration.</p>
                </div>
              )}

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-200">
                  <h2 className="text-xl font-medium text-gray-700">Total Income</h2>
                  <p className="text-4xl font-bold text-green-600 mt-2">${totalIncome}</p>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-200">
                  <h2 className="text-xl font-medium text-gray-700">Total Expenses</h2>
                  <p className="text-4xl font-bold text-red-600 mt-2">${totalExpenses}</p>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-200">
                  <h2 className="text-xl font-medium text-gray-700">Net Balance</h2>
                  <p className="text-4xl font-bold mt-2" style={{ color: parseFloat(netBalance) >= 0 ? '#10B981' : '#EF4444' }}>${netBalance}</p>
                </div>
              </div>

              {/* Add Transaction Form and Recent Transactions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Transaction</h2>
                  <TransactionForm onSave={handleAddTransaction} loading={loading} />
                </div>
                <div ref={transactionsRef} className="bg-white p-6 rounded-3xl shadow-lg border border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Transactions</h2>
                  {dataSource.length === 0 ? (
                    <div className="text-gray-500 text-center py-8">
                      <p>No transactions yet. Add one to see it here!</p>
                    </div>
                  ) : (
                    <ul className="space-y-4">
                      {recentTransactions.map(transaction => (
                        <li key={transaction.id} className={`p-4 rounded-xl flex items-center justify-between transition duration-200 ease-in-out transform hover:scale-[1.01] ${transaction.type === 'income' ? 'bg-green-50' : 'bg-red-50'}`}>
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full ${transaction.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                              {transaction.type === 'income' ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                                </svg>
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{transaction.description || 'No Description'}</p>
                              <p className="text-sm text-gray-500">{new Date(transaction.date).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <span className={`font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                            {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-6 text-center">
                    <button onClick={() => setCurrentPage('transactions')} className="px-5 py-2 text-white bg-blue-600 rounded-full shadow-md hover:bg-blue-700 transition transform hover:scale-105">
                      View All Transactions
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {userId && (
              <div className="text-sm text-gray-500 mt-8 text-center p-4">
                <p>User ID: {userId}</p>
                <p className="mt-1 text-xs">This ID is used to store your private data securely.</p>
              </div>
            )}
          </div>
        );
      case 'transactions':
        return (
          <div className="bg-white min-h-screen p-4 sm:p-8 font-sans antialiased">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900">All Transactions</h1>
                <div className="flex space-x-4">
                  <button onClick={() => setCurrentPage('landing')} className="px-5 py-2 text-white bg-blue-600 rounded-full shadow-md hover:bg-blue-700 transition transform hover:scale-105">
                    Back to the main page
                  </button>
                  <button onClick={() => setCurrentPage('dashboard')} className="px-5 py-2 text-white bg-blue-600 rounded-full shadow-md hover:bg-blue-700 transition transform hover:scale-105">
                    Back to Dashboard
                  </button>
                  <button onClick={handleDownloadPdf} disabled={pdfLoading} className="px-5 py-2 flex items-center justify-center text-white bg-green-600 rounded-full shadow-md hover:bg-green-700 transition transform hover:scale-105 disabled:bg-gray-400 disabled:transform-none">
                    {pdfLoading ? 'Generating...' : (
                      <>
                        <DownloadIcon />
                        Download PDF
                      </>
                    )}
                  </button>
                </div>
              </div>
              {!isFirebaseAvailable && (
                <div className="text-center bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-xl relative mb-4" role="alert">
                  <p>Data is being saved locally and will be lost on refresh. To enable permanent storage, please provide your Firebase configuration.</p>
                </div>
              )}
              {dataSource.length === 0 ? (
                <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-200 text-gray-500 text-center py-16">
                  <p>No transactions have been added yet.</p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {dataSource.map(transaction => (
                    <li key={transaction.id} className={`p-4 rounded-xl flex items-center justify-between transition duration-200 ease-in-out transform hover:scale-[1.01] ${transaction.type === 'income' ? 'bg-green-50' : 'bg-red-50'}`}>
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full ${transaction.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {transaction.type === 'income' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{transaction.description || 'No Description'}</p>
                          <p className="text-sm text-gray-500">{new Date(transaction.date).toLocaleDateString()} &middot; {transaction.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className={`font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                          {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
                        </span>
                        <button onClick={() => openEditModal(transaction)} className="p-2 rounded-full hover:bg-gray-200 transition">
                          <EditIcon />
                        </button>
                        <button onClick={() => handleDeleteClick(transaction.id)} className="p-2 rounded-full hover:bg-gray-200 transition">
                          <TrashIcon />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {/* Custom Edit Modal */}
            {showModal && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Transaction</h2>
                  <TransactionForm
                    transaction={currentTransaction}
                    onSave={handleEditTransaction}
                    onCancel={() => { setShowModal(false); setCurrentTransaction(null); }}
                    loading={loading}
                  />
                </div>
              </div>
            )}
            {/* Custom Confirmation Modal for deletion */}
            {showDeleteModal && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Confirm Deletion</h2>
                  <p className="text-gray-600 mb-6">Are you sure you want to delete this transaction? This action cannot be undone.</p>
                  <div className="flex justify-end space-x-4">
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      className="px-5 py-2 bg-gray-300 text-gray-800 rounded-full font-bold hover:bg-gray-400 transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmDelete}
                      className="px-5 py-2 bg-red-600 text-white rounded-full font-bold hover:bg-red-700 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'landing':
      default:
        return (
          <div className="min-h-screen bg-white font-sans text-gray-800">
            <header className="fixed top-0 left-0 w-full z-10 bg-white shadow-md rounded-b-xl">
              <nav className="max-w-7xl mx-auto flex items-center justify-between p-4">
                <div className="flex items-center space-x-2">
                  <CurrencyDollarIcon className="h-8 w-8 text-blue-600" />
                  <span className="text-2xl font-bold">FinTrack</span>
                </div>
                <button onClick={() => setCurrentPage('dashboard')} className="px-5 py-2 text-white bg-blue-600 rounded-full shadow-md hover:bg-blue-700 transition transform hover:scale-105">
                  Get Started
                </button>
              </nav>
            </header>

            <main>
              <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-24 sm:py-32 flex items-center justify-center min-h-screen pt-20">
                <div className="max-w-6xl mx-auto px-4 text-center">
                  <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight tracking-tight text-gray-900 mb-6 animate-fade-in-up">
                    Take Control of Your Finances, <br className="hidden md:inline"/>Effortlessly.
                  </h1>
                  <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-2xl mx-auto animate-fade-in-up delay-200">
                    A simple and powerful tool to track income and expenses, helping you achieve your financial goals.
                  </p>
                  <button onClick={() => setCurrentPage('dashboard')} className="px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-full shadow-lg hover:bg-blue-700 transition transform hover:scale-105 animate-fade-in-up delay-400">
                    Start Tracking Now
                  </button>
                </div>
              </section>
              <section id="features" className="py-24 sm:py-32 bg-white">
                <div className="max-w-7xl mx-auto px-4 text-center">
                  <h2 className="text-3xl sm:text-4xl font-bold mb-4">Why Choose FinTrack?</h2>
                  <p className="text-lg text-gray-600 mb-16 max-w-3xl mx-auto">
                    Our tracker is designed to be intuitive and powerful, giving you clarity on your financial health.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-gray-50 p-8 rounded-2xl shadow-lg border border-gray-100 transform transition hover:scale-105 hover:shadow-2xl">
                      <div className="flex items-center justify-center h-16 w-16 bg-blue-100 text-blue-600 rounded-full mx-auto mb-6">
                        <HomeIcon />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Simplicity</h3>
                      <p className="text-gray-600">
                        A clean and simple interface that makes tracking your money a breeze.
                      </p>
                    </div>
                    <div className="bg-gray-50 p-8 rounded-2xl shadow-lg border border-gray-100 transform transition hover:scale-105 hover:shadow-2xl">
                      <div className="flex items-center justify-center h-16 w-16 bg-blue-100 text-blue-600 rounded-full mx-auto mb-6">
                        <UserGroupIcon />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Real-Time Sync</h3>
                      <p className="text-gray-600">
                        All your data is saved in real-time to the cloud, accessible from anywhere.
                      </p>
                    </div>
                    <div className="bg-gray-50 p-8 rounded-2xl shadow-lg border border-gray-100 transform transition hover:scale-105 hover:shadow-2xl">
                      <div className="flex items-center justify-center h-16 w-16 bg-blue-100 text-blue-600 rounded-full mx-auto mb-6">
                        <SparklesIcon />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Detailed Insights</h3>
                      <p className="text-gray-600">
                        See your financial overview at a glance and make smarter decisions.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
              <section className="bg-blue-600 py-24 sm:py-32 text-white">
                <div className="max-w-6xl mx-auto px-4 text-center">
                  <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to take control?</h2>
                  <p className="text-lg mb-8 max-w-2xl mx-auto opacity-90">
                    Join thousands of people who are already managing their money better with FinTrack. It's free and easy to get started.
                  </p>
                  <button onClick={() => setCurrentPage('dashboard')} className="px-8 py-4 text-lg font-semibold text-blue-600 bg-white rounded-full shadow-lg hover:bg-gray-200 transition transform hover:scale-105">
                    Start Your Financial Journey
                  </button>
                </div>
              </section>
            </main>
            <footer className="bg-gray-900 text-white text-center py-6 mt-12 rounded-t-xl">
              <p className="text-sm opacity-75">© 2024 FinTrack. All rights reserved.</p>
            </footer>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
        .font-sans {
          font-family: 'Inter', sans-serif;
        }
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }
        .delay-200 {
          animation-delay: 0.2s;
        }
        .delay-400 {
          animation-delay: 0.4s;
        }
      `}</style>
      <script src="https://cdn.tailwindcss.com"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
      {renderView()}
    </div>
  );
};

export default App;