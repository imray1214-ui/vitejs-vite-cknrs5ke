import React, { useState, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  CheckCircle2, 
  MapPin, 
  Tag, 
  FileText, 
  X,
  Download,
  Lock,
  List,
  Image as ImageIcon,
  ArrowLeft
} from 'lucide-react';

// 【Firebase 正式上線套件】
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, orderBy } from "firebase/firestore";

// --- Firebase 連線設定 ---
// 提醒：請務必將下方的 apiKey 與 appId 替換為您在 Firebase 控制台看到的「完整」金鑰
const firebaseConfig = {
  apiKey: "AIzaSyAdKV4Z2JDCJThIr3vOQHUaldjdHhZ-xxxx", // 請填入完整金鑰
  authDomain: "stepstone-wishlist.firebaseapp.com",
  projectId: "stepstone-wishlist",
  storageBucket: "stepstone-wishlist.firebasestorage.app",
  messagingSenderId: "34073383768",
  appId: "1:34073383768:web:a9d05d529321f6450b4b2d", // 這是您截圖中的 appId
  measurementId: "G-2J9F33H4CP"
};

// 初始化 Firebase
let db;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase 初始化失敗:", error);
}

// --- 門市與社群連結常數 ---
const STORES = [
  "淡水店", "重南店", "新竹店", "員林店", "嘉義店", 
  "中壢生活館", "中壢旗艦店", "台中旗艦店", 
  "士林店", "許昌店", "桃園中華店", "汐科店"
];

const CATEGORIES = [
  "圖書類", "文具類", "玩具類", "生活用品類", "3C類", "食品類", "其他"
];

const STORE_LINE_LINKS = {
  "重南店": "https://line.me/ti/g2/y9GR2dqIfE8l2GKeeubrP0t38zhG1ieN3kW0kg?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "許昌店": "https://line.me/ti/g2/QP8xGMGTGoNWi8miqgZ7uc9PUGokyOASdNG7rg?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "士林店": "https://line.me/ti/g2/osPiU1rSihA6ISayQt25gssCcJgNuJ08kV80Pw?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "淡水店": "https://line.me/ti/g2/QbBdAoWwhgNiiv8e9ABLPPOBeJ4lrDWflLEVog?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "汐科店": "https://line.me/ti/g2/dpcjDRwYmik8EQ4_QCpW9VGS1YVtSASpaAakgQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "中壢旗艦店": "https://line.me/ti/g2/ZfmJPD09cBhXZxbi72PtFJ_oh3CUZHdtMw0RuQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "桃園中華店": "https://line.me/ti/g2/8kijTTftGF4Wqcul1idh34g4j90XiI083Rz1vQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "新竹店": "https://line.me/ti/g2/LhXZzHY45zZOZO1Kzl7k6WO8CcUaLu35q25MiA?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "台中旗艦店": "https://line.me/ti/g2/tXqLbyFSGfCs6RR5hGqVM5LGYsM1u0WSrtPEuw?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "員林店": "https://line.me/ti/g2/7rnRIEHW8lSqWz9kNVBXZ7LcVvDKUc0HkpOqWA?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "嘉義店": "https://line.me/ti/g2/_3frw_KhSSj-HHUWeMtb6FYZPuqK00ykBoW69Q?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "中壢生活館": "https://line.me/ti/g2/ZfmJPD09cBhXZxbi72PtFJ_oh3CUZHdtMw0RuQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default" 
};

// 管理者密碼
const ADMIN_PASSWORD = "84809668"; 

export default function App() {
  const [view, setView] = useState('form'); 
  const [submissions, setSubmissions] = useState([]);
  const [submittedStore, setSubmittedStore] = useState(''); 
  const [formData, setFormData] = useState({ store: '', category: '', itemName: '', imagePreview: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.size < 5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, imagePreview: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.store || !formData.category || !formData.itemName.trim()) return alert('請填寫完整資訊');
    
    setIsSubmitting(true);
    const newDoc = { ...formData, date: new Date().toLocaleString('zh-TW'), timestamp: Date.now() };

    try {
      if (db) await addDoc(collection(db, "wishlists"), newDoc);
      setSubmittedStore(formData.store);
      setView('success');
      setFormData({ store: '', category: '', itemName: '', imagePreview: null });
    } catch (err) {
      alert('資料庫寫入失敗，請檢查 Firebase 規則設定。');
    }
    setIsSubmitting(false);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setView('admin-dashboard');
      fetchData();
    } else {
      setLoginError('密碼錯誤');
    }
  };

  const fetchData = async () => {
    setIsLoadingData(true);
    if (db) {
      const q = query(collection(db, "wishlists"), orderBy("timestamp", "desc"));
      const querySnapshot = await getDocs(q);
      const data = [];
      querySnapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setSubmissions(data);
    }
    setIsLoadingData(false);
  };

  // --- 畫面渲染 ---
  if (view === 'form') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <header className="bg-green-700 text-white p-4 shadow-md text-center">
          <h1 className="text-xl font-bold">墊腳石 尋寶任務板</h1>
        </header>
        <main className="flex-1 max-w-md w-full mx-auto p-4 space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-600 mb-6">找不到想要的東西？店長幫您全台調貨，入群第一時間通知！</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm font-bold text-gray-700">1. 您常逛的門市</label>
              <select name="store" onChange={handleInputChange} className="w-full p-3 bg-gray-50 border rounded-xl">
                <option value="">請選擇門市...</option>
                {STORES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <label className="block text-sm font-bold text-gray-700">2. 許願商品分類</label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map(c => (
                  <button type="button" key={c} onClick={() => setFormData({...formData, category: c})}
                    className={`p-2 text-sm border rounded-lg ${formData.category === c ? 'bg-green-50 border-green-500 text-green-700 font-bold' : 'bg-white'}`}>
                    {c}
                  </button>
                ))}
              </div>
              <label className="block text-sm font-bold text-gray-700">3. 商品名稱或描述</label>
              <textarea name="itemName" onChange={handleInputChange} rows="3" className="w-full p-3 bg-gray-50 border rounded-xl" placeholder="請填寫詳細名稱..."></textarea>
              <label className="block text-sm font-bold text-gray-700">4. 附上圖片 (選填)</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="camera" />
              <label htmlFor="camera" className="w-full flex flex-col items-center p-4 border-2 border-dashed rounded-xl bg-gray-50 cursor-pointer">
                {formData.imagePreview ? <img src={formData.imagePreview} className="max-h-32 rounded" alt="preview" /> : <Camera size={24} className="text-gray-400" />}
              </label>
              <button type="submit" disabled={isSubmitting} className="w-full py-4 bg-green-700 text-white rounded-xl font-bold text-lg shadow-lg">
                {isSubmitting ? '送出中...' : '送出許願任務'}
              </button>
            </form>
          </div>
          <button onClick={() => setView('admin-login')} className="w-full text-xs text-gray-300">門市後台</button>
        </main>
      </div>
    );
  }

  if (view === 'success') {
    const lineLink = STORE_LINE_LINKS[submittedStore];
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-sm w-full">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">許願送出成功！</h2>
          <p className="text-gray-600 mb-6">請務必加入專屬社群，店長尋獲後將第一時間通知您！</p>
          <a href={lineLink} target="_blank" rel="noreferrer" className="block w-full py-4 bg-[#06C755] text-white rounded-xl font-bold mb-4">
            立即加入 {submittedStore} LINE 社群
          </a>
          <button onClick={() => setView('form')} className="text-gray-400 text-sm underline">返回</button>
        </div>
      </div>
    );
  }

  if (view === 'admin-login') {
    return (
      <div className="min-h-screen bg-gray-800 flex items-center justify-center p-4">
        <form onSubmit={handleAdminLogin} className="bg-white p-6 rounded-2xl w-full max-w-sm">
          <h2 className="text-xl font-bold mb-4 flex items-center"><Lock size={20} className="mr-2"/>管理員登入</h2>
          {loginError && <p className="text-red-500 text-sm mb-2">{loginError}</p>}
          <input type="password" onChange={(e) => setPasswordInput(e.target.value)} className="w-full p-3 border rounded-lg mb-4" placeholder="請輸入密碼" />
          <button type="submit" className="w-full py-3 bg-gray-800 text-white rounded-lg font-bold">登入</button>
        </form>
      </div>
    );
  }

  if (view === 'admin-dashboard') {
    return (
      <div className="min-h-screen bg-gray-100 p-4">
        <header className="flex justify-between items-center mb-4">
          <button onClick={() => setView('form')} className="flex items-center text-sm"><ArrowLeft size={16} className="mr-1"/>返回</button>
          <h1 className="font-bold">許願資料總覽 ({submissions.length})</h1>
        </header>
        <button onClick={fetchData} className="w-full py-2 bg-blue-600 text-white rounded mb-4">刷新雲端資料</button>
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3">時間</th>
                <th className="p-3">門市</th>
                <th className="p-3">品名</th>
                <th className="p-3">圖</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map(s => (
                <tr key={s.id} className="border-t">
                  <td className="p-3 text-xs">{s.date}</td>
                  <td className="p-3 font-bold">{s.store}</td>
                  <td className="p-3">{s.itemName}</td>
                  <td className="p-3">{s.imagePreview ? <ImageIcon size={16} className="text-blue-500" /> : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
}