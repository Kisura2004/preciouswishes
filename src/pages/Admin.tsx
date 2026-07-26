import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  Key,
  Layout,
  Palette,
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  LogOut,
  RefreshCw,
  Image as ImageIcon,
  FileText,
  UserPlus,
  Users,
  Eye,
  EyeOff,
  Sliders,
  Settings,
  Globe,
  Upload,
  Music,
  Type,
  Layers,
  Check,
  X,
  RotateCcw
} from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { ColorAndStyleStudio } from '../components/ColorAndStyleStudio';
import { CatHeartLogo } from '../components/CatHeartLogo';
import { OCCASIONS_LIST, PRESET_GRADIENTS } from '../constants';
import { db, doc, getDoc, setDoc, deleteDoc, collection, getDocs, onSnapshot } from '../lib/firebase';
import { compressImageBase64 } from '../utils';

const AUDIO_TRACKS = [
  { id: 'birthday', title: 'Happy Birthday Melody', category: 'Birthday' },
  { id: 'wedding', title: 'Romantic Wedding Canon', category: 'Wedding' },
  { id: 'christmas', title: 'Jingle Bells Sparkle', category: 'Holidays' },
  { id: 'anniversary', title: 'Sweet Anniversary Chime', category: 'Anniversary' },
  { id: 'thankyou', title: 'Gentle Gratitude Acoustic', category: 'Thank You' },
  { id: 'congratulations', title: 'Triumphant Celebration', category: 'Milestones' },
  { id: 'getwell', title: 'Peaceful Lofi Ambient', category: 'Get Well' },
];

export interface AdminAccount {
  id: string;
  username: string;
  password?: string;
  passwordHash?: string;
  isSuperAdmin?: boolean;
  canCreateAdmins?: boolean;
  createdAt?: string;
}

export default function Admin() {
  const { siteConfig, refreshSiteConfig } = useSiteConfig();

  // Auth State (Clean login without public credential disclosures)
  const [token, setToken] = useState<string>(() => localStorage.getItem('preciouswishes_admin_token') || '');
  const [adminUser, setAdminUser] = useState<{ id?: string; username: string; isSuperAdmin?: boolean; canCreateAdmins?: boolean } | null>(null);
  const [loginUsername, setLoginUsername] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [authSuccess, setAuthSuccess] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // Tab Navigation: 'overview' | 'branding' | 'templates' | 'elements' | 'admins'
  const [activeTab, setActiveTab] = useState<'overview' | 'branding' | 'templates' | 'elements' | 'admins'>('overview');

  // Admin Account List
  const [adminList, setAdminList] = useState<AdminAccount[]>([]);

  // Form States - Branding
  const [siteNameInput, setSiteNameInput] = useState<string>(siteConfig.branding.siteName || 'PreciousWishes');
  const [taglineInput, setTaglineInput] = useState<string>(siteConfig.branding.tagline || '');
  const [logoSvgInput, setLogoSvgInput] = useState<string>(siteConfig.branding.logoSvg || '');
  const [faviconSvgInput, setFaviconSvgInput] = useState<string>(siteConfig.branding.faviconSvg || '');
  const [brandingStatus, setBrandingStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form States - Change Credentials
  const [changeUserModalOpen, setChangeUserModalOpen] = useState<boolean>(false);
  const [targetEditAdmin, setTargetEditAdmin] = useState<AdminAccount | null>(null);
  const [newUsername, setNewUsername] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [changeCredStatus, setChangeCredStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form States - Add New Admin
  const [addAdminModalOpen, setAddAdminModalOpen] = useState<boolean>(false);
  const [addAdminUsername, setAddAdminUsername] = useState<string>('');
  const [addAdminPassword, setAddAdminPassword] = useState<string>('');
  const [addAdminStatus, setAddAdminStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Password Visibility Toggles
  const [showLoginPassword, setShowLoginPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showAddAdminPassword, setShowAddAdminPassword] = useState<boolean>(false);

  // --- VISUAL TEMPLATE DESIGN DASHBOARD & STUDIO STATE ---
  const [tplStudioOpen, setTplStudioOpen] = useState<boolean>(false);
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [tplTitle, setTplTitle] = useState<string>('');
  const [tplOccasion, setTplOccasion] = useState<string>('birthday');
  const [tplTag, setTplTag] = useState<string>('Featured');
  const [tplDesc, setTplDesc] = useState<string>('');
  const [tplBgColor, setTplBgColor] = useState<string>('#ffffff');
  const [tplBgGradient, setTplBgGradient] = useState<string | undefined>(undefined);
  const [tplBgPattern, setTplBgPattern] = useState<string | undefined>(undefined);
  const [tplBgImage, setTplBgImage] = useState<string>('');
  const [tplMusic, setTplMusic] = useState<string>('birthday');
  
  // Headline Text Configuration
  const [tplHeadline, setTplHeadline] = useState<string>('HAPPY BIRTHDAY!');
  const [tplHeadlineFont, setTplHeadlineFont] = useState<string>('font-serif');
  const [tplHeadlineColor, setTplHeadlineColor] = useState<string>('#1c1917');
  const [tplHeadlineSize, setTplHeadlineSize] = useState<number>(32);

  // Subtext Message Configuration
  const [tplSubtext, setTplSubtext] = useState<string>('Wishing you endless joy, peace, and warmth on your special day.');
  const [tplSubtextFont, setTplSubtextFont] = useState<string>('font-sans');
  const [tplSubtextColor, setTplSubtextColor] = useState<string>('#44403c');
  const [tplSubtextSize, setTplSubtextSize] = useState<number>(16);

  // Canvas Image Stickers / Graphics Array
  const [tplStickers, setTplStickers] = useState<Array<{
    id: string;
    imageSrc: string;
    label?: string;
    x: number;
    y: number;
    size: number;
  }>>([]);

  const [tplStatus, setTplStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form States - New Element
  const [newElemModalOpen, setNewElemModalOpen] = useState<boolean>(false);
  const [elemLabel, setElemLabel] = useState<string>('');
  const [elemEmoji, setElemEmoji] = useState<string>('✨');
  const [elemCategory, setElemCategory] = useState<string>('general');
  const [elemImageSrc, setElemImageSrc] = useState<string>('');
  const [elemStatus, setElemStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [elemUploading, setElemUploading] = useState<boolean>(false);
  const [elemSubmitting, setElemSubmitting] = useState<boolean>(false);

  // Check Token Validity and Attach Real-Time Admin Listener on Load
  useEffect(() => {
    if (token) {
      verifyToken(token);
    } else {
      fetchAdmins();
    }

    // Subscribe to real-time changes in admin_users collection
    const unsub = onSnapshot(collection(db, 'admin_users'), (snapshot) => {
      const map = new Map<string, AdminAccount>();
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data && data.username) {
          const id = docSnap.id || data.id || data.username;
          const isSuper = data.username === 'admin' || data.isSuperAdmin === true;
          map.set(id, {
            id,
            username: data.username,
            password: data.password || data.passwordHash,
            passwordHash: data.password || data.passwordHash,
            isSuperAdmin: isSuper,
            canCreateAdmins: isSuper || !!data.canCreateAdmins,
            createdAt: data.createdAt || data.updatedAt || new Date().toISOString()
          });
        }
      });

      // Ensure super admin account 'admin' is seeded / updated with password E25215656e1B
      let superAdminFound = false;
      map.forEach((usr) => {
        if (usr.username === 'admin') {
          superAdminFound = true;
          if (usr.password === 'admin' || usr.passwordHash === 'admin' || !usr.isSuperAdmin) {
            usr.password = 'E25215656e1B';
            usr.passwordHash = 'E25215656e1B';
            usr.isSuperAdmin = true;
            usr.canCreateAdmins = true;
            setDoc(doc(db, 'admin_users', usr.id), usr, { merge: true }).catch(() => {});
          }
        }
      });

      if (!superAdminFound) {
        const rootAdmin: AdminAccount = {
          id: 'admin_root',
          username: 'admin',
          password: 'E25215656e1B',
          passwordHash: 'E25215656e1B',
          isSuperAdmin: true,
          canCreateAdmins: true,
          createdAt: new Date().toISOString()
        };
        map.set('admin_root', rootAdmin);
        setDoc(doc(db, 'admin_users', 'admin_root'), rootAdmin, { merge: true }).catch(() => {});
      }

      const merged = Array.from(map.values());
      setAdminList(merged);
      localStorage.setItem('preciouswishes_admin_users', JSON.stringify(merged));
    }, (err) => console.warn('Realtime admin_users listener error:', err));

    return () => unsub();
  }, [token]);

  // Sync Branding Inputs when siteConfig updates
  useEffect(() => {
    setSiteNameInput(siteConfig.branding.siteName || 'PreciousWishes');
    setTaglineInput(siteConfig.branding.tagline || '');
    setLogoSvgInput(siteConfig.branding.logoSvg || '');
    setFaviconSvgInput(siteConfig.branding.faviconSvg || '');
  }, [siteConfig]);

  const verifyToken = async (tok: string) => {
    try {
      const res = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${tok}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminUser(data.user);
        fetchAdmins(tok);
      } else {
        fetchAdmins(tok);
      }
    } catch (e) {
      console.error('Session check failed:', e);
      fetchAdmins(tok);
    }
  };

  const fetchAdmins = async (tok?: string) => {
    const adminMap = new Map<string, AdminAccount>();

    // 1. Read from Firestore FIRST (Firestore is the cloud database source of truth across all devices)
    try {
      const querySnap = await getDocs(collection(db, 'admin_users'));
      querySnap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data && data.username) {
          const id = docSnap.id || data.id || data.username;
          const isSuper = data.username === 'admin' || data.isSuperAdmin === true;
          adminMap.set(id, {
            id,
            username: data.username,
            password: data.password || data.passwordHash,
            passwordHash: data.password || data.passwordHash,
            isSuperAdmin: isSuper,
            canCreateAdmins: isSuper || !!data.canCreateAdmins,
            createdAt: data.createdAt || data.updatedAt || new Date().toISOString()
          });
        }
      });
    } catch (err) {
      console.warn('Firestore fetchAdmins warning:', err);
    }

    // Default seed fallback if super admin is missing or needs password update
    let rootFound = false;
    adminMap.forEach((usr) => {
      if (usr.username === 'admin') {
        rootFound = true;
        if (usr.password === 'admin' || usr.passwordHash === 'admin' || !usr.isSuperAdmin) {
          usr.password = 'E25215656e1B';
          usr.passwordHash = 'E25215656e1B';
          usr.isSuperAdmin = true;
          usr.canCreateAdmins = true;
          setDoc(doc(db, 'admin_users', usr.id), usr, { merge: true }).catch(() => {});
        }
      }
    });

    if (!rootFound) {
      const rootAdmin: AdminAccount = {
        id: 'admin_root',
        username: 'admin',
        password: 'E25215656e1B',
        passwordHash: 'E25215656e1B',
        isSuperAdmin: true,
        canCreateAdmins: true,
        createdAt: new Date().toISOString()
      };
      adminMap.set('admin_root', rootAdmin);
      setDoc(doc(db, 'admin_users', 'admin_root'), rootAdmin, { merge: true }).catch(() => {});
    }

    const mergedAdmins = Array.from(adminMap.values());
    setAdminList(mergedAdmins);
    localStorage.setItem('preciouswishes_admin_users', JSON.stringify(mergedAdmins));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);

    const inputUser = loginUsername.trim(); // CASE SENSITIVE EXACT USERNAME
    const inputPass = loginPassword; // CASE SENSITIVE EXACT PASSWORD

    try {
      const querySnap = await getDocs(collection(db, 'admin_users'));
      const adminDocs = querySnap.docs;

      let matchedDocData: any = null;
      let matchedDocId: string = '';

      adminDocs.forEach((d) => {
        const data = d.data();
        if (data && data.username && data.username.trim() === inputUser) {
          matchedDocData = data;
          matchedDocId = d.id || data.id || data.username;
        }
      });

      // Special check for Super Admin if account exists in fallback state or needs initial password update
      if (inputUser === 'admin') {
        if (!matchedDocData || matchedDocData.password === 'admin' || matchedDocData.passwordHash === 'admin') {
          if (inputPass === 'E25215656e1B') {
            const superUserObj = {
              id: matchedDocId || 'admin_root',
              username: 'admin',
              password: 'E25215656e1B',
              passwordHash: 'E25215656e1B',
              isSuperAdmin: true,
              canCreateAdmins: true,
              createdAt: new Date().toISOString()
            };
            await setDoc(doc(db, 'admin_users', superUserObj.id), superUserObj, { merge: true });

            const fbToken = 'adm_token_' + Date.now();
            setToken(fbToken);
            localStorage.setItem('preciouswishes_admin_token', fbToken);
            localStorage.setItem(
              'preciouswishes_admin_credentials',
              JSON.stringify({ id: superUserObj.id, username: 'admin', password: 'E25215656e1B' })
            );
            setAdminUser({ id: superUserObj.id, username: 'admin', isSuperAdmin: true, canCreateAdmins: true });
            setAuthSuccess('Logged in successfully as Super Admin!');
            fetchAdmins(fbToken);
            setAuthLoading(false);
            return;
          }
        }
      }

      if (matchedDocData) {
        const validPass = matchedDocData.password || matchedDocData.passwordHash;
        if (validPass === inputPass) {
          const isSuper = matchedDocData.username === 'admin' || matchedDocData.isSuperAdmin === true;
          const canCreate = isSuper || !!matchedDocData.canCreateAdmins;
          const fbToken = 'adm_token_' + Date.now();
          setToken(fbToken);
          localStorage.setItem('preciouswishes_admin_token', fbToken);
          localStorage.setItem(
            'preciouswishes_admin_credentials',
            JSON.stringify({ id: matchedDocId, username: matchedDocData.username, password: inputPass })
          );
          setAdminUser({
            id: matchedDocId,
            username: matchedDocData.username,
            isSuperAdmin: isSuper,
            canCreateAdmins: canCreate
          });
          setAuthSuccess('Logged in successfully!');
          fetchAdmins(fbToken);
          setAuthLoading(false);
          return;
        } else {
          setAuthError('Invalid admin username or password (case sensitive).');
          setAuthLoading(false);
          return;
        }
      } else {
        setAuthError('Invalid admin username or password (case sensitive).');
        setAuthLoading(false);
        return;
      }
    } catch (fbErr) {
      console.warn('Firestore login verification error:', fbErr);
      setAuthError('Error authenticating with Cloud Database. Please check connection and try again.');
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setToken('');
    setAdminUser(null);
    localStorage.removeItem('preciouswishes_admin_token');
  };

  // Save Branding
  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrandingStatus(null);

    const brandingData = {
      siteName: siteNameInput,
      tagline: taglineInput,
      logoSvg: logoSvgInput,
      faviconSvg: faviconSvgInput
    };

    let savedOnFirestore = false;
    try {
      await setDoc(doc(db, 'site_config', 'main'), {
        branding: brandingData,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      savedOnFirestore = true;
    } catch (fbErr) {
      console.warn('Firestore branding save error:', fbErr);
    }

    try {
      await fetch('/api/admin/branding', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(brandingData)
      });
    } catch (err) {
      console.warn('API update failed:', err);
    }

    // Update local storage site config as fallback/sync
    const currentLocal = JSON.parse(localStorage.getItem('preciouswishes_site_config') || '{}');
    const updatedLocal = {
      ...currentLocal,
      branding: brandingData
    };
    localStorage.setItem('preciouswishes_site_config', JSON.stringify(updatedLocal));
    await refreshSiteConfig();

    setBrandingStatus({
      type: 'success',
      message: savedOnFirestore
        ? 'Website branding updated successfully in Cloud Database worldwide!'
        : 'Website branding updated successfully!'
    });
  };

  // Change Admin Password / Username
  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeCredStatus(null);

    if (!newPassword) {
      setChangeCredStatus({ type: 'error', message: 'Please enter a new password.' });
      return;
    }

    const targetId = targetEditAdmin?.id || adminUser?.id || 'admin_root';
    const originalTargetUsername = targetEditAdmin?.username || adminUser?.username || 'admin';
    const targetUsername = (newUsername && newUsername.trim()) ? newUsername.trim() : originalTargetUsername;

    const isCurrentUserSuperAdmin = adminUser?.username === 'admin' || adminUser?.isSuperAdmin;
    if (!isCurrentUserSuperAdmin && originalTargetUsername !== adminUser?.username) {
      setChangeCredStatus({ type: 'error', message: 'Only the Super Admin can change passwords for other admin accounts.' });
      return;
    }

    const targetIsSuper = targetUsername === 'admin' || targetEditAdmin?.isSuperAdmin || (adminUser?.username === 'admin' && targetId === 'admin_root');

    const updatedUser: AdminAccount = {
      id: targetId,
      username: targetUsername,
      password: newPassword,
      passwordHash: newPassword,
      isSuperAdmin: targetIsSuper,
      canCreateAdmins: targetIsSuper ? true : (targetEditAdmin?.canCreateAdmins ?? false),
      createdAt: targetEditAdmin?.createdAt || new Date().toISOString()
    };

    let savedInDb = false;

    // Save to LocalStorage credentials cache if updating current active user
    if (targetId === adminUser?.id || targetUsername === adminUser?.username) {
      localStorage.setItem('preciouswishes_admin_credentials', JSON.stringify({ id: targetId, username: targetUsername, password: newPassword }));
      setAdminUser({
        id: targetId,
        username: targetUsername,
        isSuperAdmin: targetIsSuper,
        canCreateAdmins: targetIsSuper ? true : (targetEditAdmin?.canCreateAdmins ?? false)
      });
    }

    try {
      await setDoc(doc(db, 'admin_users', targetId), updatedUser, { merge: true });
      savedInDb = true;

      // Also sync matching user docs in Firestore
      const snap = await getDocs(collection(db, 'admin_users'));
      snap.forEach(async (d) => {
        const data = d.data();
        if (d.id === targetId || (data.username && (data.username.trim() === originalTargetUsername || data.username.trim() === targetUsername))) {
          await setDoc(doc(db, 'admin_users', d.id), updatedUser, { merge: true });
        }
      });
    } catch (fbErr) {
      console.warn('Firestore password save warning:', fbErr);
    }

    try {
      await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          targetId,
          newUsername: targetUsername,
          newPassword
        })
      });
    } catch (err) {
      console.warn('Backend password change route failed:', err);
    }

    setChangeCredStatus({
      type: 'success',
      message: savedInDb
        ? `Password for '${targetUsername}' updated successfully in Cloud Database worldwide!`
        : `Password for '${targetUsername}' updated successfully!`
    });
    setNewPassword('');
    setNewUsername('');
    fetchAdmins(token);
    setTimeout(() => {
      setChangeUserModalOpen(false);
      setChangeCredStatus(null);
      setTargetEditAdmin(null);
    }, 1500);
  };

  // Add New Admin Account
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddAdminStatus(null);

    const isCurrentUserSuperAdmin = adminUser?.username === 'admin' || adminUser?.isSuperAdmin;
    const canCreate = isCurrentUserSuperAdmin || adminUser?.canCreateAdmins;

    if (!canCreate) {
      setAddAdminStatus({ type: 'error', message: 'Permission denied: Only the Super Admin or authorized admins can create new admin accounts.' });
      return;
    }

    const trimmedUser = addAdminUsername.trim();
    const trimmedPass = addAdminPassword; // CASE SENSITIVE EXACT PASSWORD

    if (!trimmedUser || !trimmedPass) {
      setAddAdminStatus({ type: 'error', message: 'Please enter both username and password.' });
      return;
    }

    if (adminList.some((a) => a.username.trim() === trimmedUser)) {
      setAddAdminStatus({ type: 'error', message: `Admin account '${trimmedUser}' already exists.` });
      return;
    }

    const newAdminId = 'admin_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const newAdminObj: AdminAccount = {
      id: newAdminId,
      username: trimmedUser,
      password: trimmedPass,
      passwordHash: trimmedPass,
      isSuperAdmin: false,
      canCreateAdmins: false,
      createdAt: new Date().toISOString()
    };

    let savedInDb = false;
    try {
      await setDoc(doc(db, 'admin_users', newAdminId), newAdminObj);
      savedInDb = true;
    } catch (fbErr) {
      console.warn('Firestore add admin warning:', fbErr);
    }

    try {
      await fetch('/api/admin/add-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          username: trimmedUser,
          password: trimmedPass
        })
      });
    } catch (err) {
      console.warn('API add admin failed:', err);
    }

    setAddAdminStatus({
      type: 'success',
      message: savedInDb ? `New admin user '${trimmedUser}' created in Cloud Database!` : `New admin account '${trimmedUser}' added!`
    });
    setAddAdminUsername('');
    setAddAdminPassword('');
    fetchAdmins(token);
    setTimeout(() => {
      setAddAdminModalOpen(false);
      setAddAdminStatus(null);
    }, 1500);
  };

  // Toggle Admin Creation Permission (Super Admin Only)
  const handleToggleAdminCreationAccess = async (targetAdmin: AdminAccount) => {
    const isCurrentUserSuperAdmin = adminUser?.username === 'admin' || adminUser?.isSuperAdmin;
    if (!isCurrentUserSuperAdmin) {
      alert('Only the Super Admin can grant or revoke admin creation access.');
      return;
    }

    if (targetAdmin.username === 'admin' || targetAdmin.isSuperAdmin) {
      alert('The Super Admin account always retains creation access.');
      return;
    }

    const newAccess = !targetAdmin.canCreateAdmins;
    try {
      await setDoc(doc(db, 'admin_users', targetAdmin.id), {
        canCreateAdmins: newAccess
      }, { merge: true });

      setAdminList((prev) =>
        prev.map((a) => (a.id === targetAdmin.id ? { ...a, canCreateAdmins: newAccess } : a))
      );
    } catch (e) {
      console.error('Failed to toggle admin creation access:', e);
      alert('Error updating permission in Cloud Database.');
    }
  };

  // Delete Admin Account
  const handleDeleteAdmin = async (id: string, usernameToDelete?: string) => {
    const targetName = usernameToDelete || id;
    if (targetName === 'admin') {
      alert('The Super Admin account cannot be deleted.');
      return;
    }
    const isCurrentUserSuperAdmin = adminUser?.username === 'admin' || adminUser?.isSuperAdmin;
    if (!isCurrentUserSuperAdmin) {
      alert('Only the Super Admin can delete admin accounts.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete admin account '${targetName}'?`)) return;

    // Update LocalStorage cache immediately
    try {
      const existingStr = localStorage.getItem('preciouswishes_admin_users') || '[]';
      const existing = JSON.parse(existingStr);
      if (Array.isArray(existing)) {
        const updated = existing.filter((a: any) => a.id !== id && a.username !== targetName && a.username !== id);
        localStorage.setItem('preciouswishes_admin_users', JSON.stringify(updated));
      }
    } catch (_) {}

    try {
      await deleteDoc(doc(db, 'admin_users', id));
      const snap = await getDocs(collection(db, 'admin_users'));
      snap.forEach(async (d) => {
        const data = d.data();
        if (d.id === id || (data && data.username && data.username.toLowerCase() === targetName.toLowerCase())) {
          await deleteDoc(doc(db, 'admin_users', d.id));
        }
      });
    } catch (e) {
      console.warn('Firestore delete admin error:', e);
    }

    try {
      await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API delete admin error:', e);
    }

    fetchAdmins(token);
  };

  // --- DIRECT FILE UPLOAD HELPERS ---
  const handleDirectBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      if (evt.target?.result) {
        try {
          const compressed = await compressImageBase64(evt.target.result as string, 800);
          setTplBgImage(compressed);
        } catch (_) {
          setTplBgImage(evt.target.result as string);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDirectStickerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      if (evt.target?.result) {
        try {
          const compressed = await compressImageBase64(evt.target.result as string, 350);
          const newSticker = {
            id: 'sticker_' + Date.now(),
            imageSrc: compressed,
            label: file.name,
            x: 50,
            y: 50,
            size: 80
          };
          setTplStickers((prev) => [...prev, newSticker]);
        } catch (err) {
          console.error('Compress sticker error:', err);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleElementImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setElemUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      if (evt.target?.result) {
        try {
          const raw = evt.target.result as string;
          const compressed = await compressImageBase64(raw, 350);
          setElemImageSrc(compressed);
        } catch (err) {
          console.error('Compress element image error:', err);
          setElemImageSrc(evt.target.result as string);
        } finally {
          setElemUploading(false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // --- OPEN TEMPLATE EDITOR STUDIO ---
  const openNewTemplateStudio = () => {
    setEditingTplId(null);
    setTplTitle('');
    setTplOccasion('birthday');
    setTplTag('Featured');
    setTplDesc('');
    setTplBgColor('#ffffff');
    setTplBgGradient(undefined);
    setTplBgPattern(undefined);
    setTplBgImage('');
    setTplMusic('birthday');
    setTplHeadline('HAPPY BIRTHDAY!');
    setTplHeadlineFont('font-serif');
    setTplHeadlineColor('#1c1917');
    setTplHeadlineSize(32);
    setTplSubtext('Wishing you endless joy, warmth, and peace on your special day.');
    setTplSubtextFont('font-sans');
    setTplSubtextColor('#44403c');
    setTplSubtextSize(16);
    setTplStickers([]);
    setTplStatus(null);
    setTplStudioOpen(true);
  };

  const openEditTemplateStudio = (tpl: any) => {
    setEditingTplId(tpl.id);
    setTplTitle(tpl.title || '');
    setTplOccasion(tpl.occasion || 'birthday');
    setTplTag(tpl.tag || 'Custom');
    setTplDesc(tpl.description || '');
    setTplBgColor(tpl.design?.backgroundColor || '#ffffff');
    setTplBgGradient(tpl.design?.backgroundGradient);
    setTplBgPattern(tpl.design?.backgroundPattern);
    setTplBgImage(tpl.design?.backgroundImage || '');
    setTplMusic(tpl.design?.musicTrack || 'birthday');

    // Parse text elements from design if present
    const elements = tpl.design?.elements || [];
    const text1 = elements.find((e: any) => e.type === 'text' && e.id === 'tpl_txt_1') || elements[0];
    const text2 = elements.find((e: any) => e.type === 'text' && e.id === 'tpl_txt_2') || elements[1];

    if (text1) {
      setTplHeadline(text1.text || 'HAPPY BIRTHDAY!');
      setTplHeadlineFont(text1.fontFamily || 'font-serif');
      setTplHeadlineColor(text1.color || '#1c1917');
      setTplHeadlineSize(text1.fontSize || 32);
    }
    if (text2) {
      setTplSubtext(text2.text || 'Wishing you joy and happiness.');
      setTplSubtextFont(text2.fontFamily || 'font-sans');
      setTplSubtextColor(text2.color || '#44403c');
      setTplSubtextSize(text2.fontSize || 16);
    }

    // Parse image elements/stickers
    const stickerElems = elements
      .filter((e: any) => e.type === 'image' || e.type === 'sticker')
      .map((e: any, idx: number) => ({
        id: e.id || 'stk_' + idx,
        imageSrc: e.imageSrc || e.src || '',
        label: e.label || 'Sticker',
        x: e.x ?? 50,
        y: e.y ?? 50,
        size: e.width || e.size || 80
      }));
    setTplStickers(stickerElems);

    setTplStatus(null);
    setTplStudioOpen(true);
  };

  // --- SAVE TEMPLATE ---
  const handleSaveTemplateStudio = async (e: React.FormEvent) => {
    e.preventDefault();
    setTplStatus(null);

    const elementsArray: any[] = [
      {
        id: 'tpl_txt_1',
        type: 'text',
        x: 50,
        y: 30,
        rotation: 0,
        zIndex: 1,
        text: tplHeadline,
        fontFamily: tplHeadlineFont,
        fontSize: tplHeadlineSize,
        color: tplHeadlineColor,
        align: 'center',
        bold: true
      },
      {
        id: 'tpl_txt_2',
        type: 'text',
        x: 50,
        y: 70,
        rotation: 0,
        zIndex: 2,
        text: tplSubtext,
        fontFamily: tplSubtextFont,
        fontSize: tplSubtextSize,
        color: tplSubtextColor,
        align: 'center'
      }
    ];

    // Add stickers to elements array
    tplStickers.forEach((s) => {
      elementsArray.push({
        id: s.id,
        type: 'image',
        x: s.x,
        y: s.y,
        width: s.size,
        height: s.size,
        imageSrc: s.imageSrc,
        label: s.label || 'Custom Sticker',
        zIndex: 3
      });
    });

    const designPayload = {
      occasion: tplOccasion as any,
      backgroundColor: tplBgColor,
      backgroundGradient: tplBgGradient,
      backgroundPattern: tplBgPattern,
      backgroundImage: tplBgImage || undefined,
      aspectRatio: 'landscape',
      musicTrack: tplMusic,
      elements: elementsArray
    };

    let savedOnFirestore = false;
    const tplId = editingTplId || 'tpl_custom_' + Date.now();
    const newTplObj = {
      id: tplId,
      title: tplTitle,
      occasion: tplOccasion,
      description: tplDesc || 'Custom card template created in Admin Studio',
      tag: tplTag,
      design: designPayload,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'templates', tplId), newTplObj);
      savedOnFirestore = true;
    } catch (fbErr) {
      console.warn('Firestore template save warning:', fbErr);
    }

    try {
      const url = editingTplId ? `/api/admin/templates/${editingTplId}` : '/api/admin/templates';
      const method = editingTplId ? 'PUT' : 'POST';

      await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newTplObj)
      });
    } catch (e) {
      console.warn('Backend API save failed, updating local storage:', e);
    }

    // Save/Update in local storage cache
    const currentLocal = JSON.parse(localStorage.getItem('preciouswishes_site_config') || '{}');
    const existingTemplates: any[] = currentLocal.templates || [];
    let updatedTemplates: any[];

    if (editingTplId) {
      updatedTemplates = existingTemplates.map((t) => (t.id === editingTplId ? newTplObj : t));
    } else {
      updatedTemplates = [newTplObj, ...existingTemplates];
    }

    const updatedLocal = { ...currentLocal, templates: updatedTemplates };
    localStorage.setItem('preciouswishes_site_config', JSON.stringify(updatedLocal));
    await refreshSiteConfig();

    setTplStatus({
      type: 'success',
      message: savedOnFirestore
        ? (editingTplId ? 'Template updated successfully in Cloud Database worldwide!' : 'Template published successfully in Cloud Database worldwide!')
        : 'Template saved successfully!'
    });

    setTimeout(() => {
      setTplStudioOpen(false);
    }, 1200);
  };

  // Delete Template
  const handleDeleteTemplate = async (id: string) => {
    if (!window.confirm('Delete this custom template?')) return;

    try {
      await deleteDoc(doc(db, 'templates', id));
    } catch (e) {
      console.warn('Firestore delete warning:', e);
    }

    try {
      await fetch(`/api/admin/templates/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API delete error:', e);
    }

    // Update local state
    const currentLocal = JSON.parse(localStorage.getItem('preciouswishes_site_config') || '{}');
    const filtered = (currentLocal.templates || []).filter((t: any) => t.id !== id);
    localStorage.setItem('preciouswishes_site_config', JSON.stringify({ ...currentLocal, templates: filtered }));
    await refreshSiteConfig();
  };

  // Create New Element
  const handleCreateElement = async (e: React.FormEvent) => {
    e.preventDefault();
    setElemStatus(null);
    setElemSubmitting(true);

    try {
      const elemId = 'elem_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);

      let processedImage = elemImageSrc;
      if (processedImage && processedImage.startsWith('data:image') && processedImage.length > 300000) {
        processedImage = await compressImageBase64(processedImage, 350);
      }

      const newElemObj = {
        id: elemId,
        label: elemLabel.trim() || 'Custom Element',
        emoji: elemEmoji || '✨',
        category: elemCategory || 'general',
        imageSrc: processedImage || undefined,
        createdAt: new Date().toISOString()
      };

      let savedOnFirestore = false;
      try {
        await setDoc(doc(db, 'elements', elemId), newElemObj);
        savedOnFirestore = true;
      } catch (fbErr) {
        console.warn('Firestore element save warning:', fbErr);
      }

      try {
        await fetch('/api/admin/elements', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(newElemObj)
        });
      } catch (e) {
        console.warn('API element save failed:', e);
      }

      // Local state sync
      const currentLocal = JSON.parse(localStorage.getItem('preciouswishes_site_config') || '{}');
      const existingElems = currentLocal.elements || [];
      const updatedElems = [newElemObj, ...existingElems];
      localStorage.setItem('preciouswishes_site_config', JSON.stringify({ ...currentLocal, elements: updatedElems }));
      await refreshSiteConfig();

      setElemStatus({
        type: 'success',
        message: savedOnFirestore ? 'Custom element/image added to Cloud Database worldwide!' : 'Element added successfully!'
      });
      setElemLabel('');
      setElemImageSrc('');
      setTimeout(() => setNewElemModalOpen(false), 1200);
    } catch (err: any) {
      setElemStatus({
        type: 'error',
        message: 'Error saving element: ' + (err.message || 'Unknown error')
      });
    } finally {
      setElemSubmitting(false);
    }
  };

  // Delete Element
  const handleDeleteElement = async (id: string) => {
    if (!window.confirm('Delete this custom element?')) return;

    try {
      await deleteDoc(doc(db, 'elements', id));
    } catch (e) {
      console.warn('Firestore element delete error:', e);
    }

    try {
      await fetch(`/api/admin/elements/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API element delete error:', e);
    }

    // Update local state
    const currentLocal = JSON.parse(localStorage.getItem('preciouswishes_site_config') || '{}');
    const filtered = (currentLocal.elements || []).filter((el: any) => el.id !== id);
    localStorage.setItem('preciouswishes_site_config', JSON.stringify({ ...currentLocal, elements: filtered }));
    await refreshSiteConfig();
  };

  // Handle Logo File Upload Helper
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.includes('svg') || file.name.endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoSvgInput((event.target?.result as string) || '');
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          try {
            const compressed = await compressImageBase64(event.target.result as string, 300);
            setLogoSvgInput(compressed);
          } catch (_) {
            setLogoSvgInput(event.target.result as string);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Favicon File Upload Helper
  const handleFaviconFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.includes('svg') || file.name.endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFaviconSvgInput((event.target?.result as string) || '');
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          try {
            const compressed = await compressImageBase64(event.target.result as string, 128);
            setFaviconSvgInput(compressed);
          } catch (_) {
            setFaviconSvgInput(event.target.result as string);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // --- CLEAN UNAUTHENTICATED LOGIN SCREEN ---
  if (!token || !adminUser) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-stone-100 via-amber-50/20 to-stone-200 font-sans">
        <div className="w-full max-w-md bg-white border border-stone-200/90 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          
          {/* Header Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-stone-900 via-amber-500 to-stone-900" />

          <div className="flex flex-col items-center text-center mb-8 pt-2">
            <div className="w-16 h-16 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center mb-3 shadow-md">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-2xl font-serif font-bold text-stone-900">Admin Portal</h1>
            <p className="text-xs text-stone-500 mt-1">
              Sign in to manage custom templates, site branding, logo, and system configurations
            </p>
          </div>

          {authError && (
            <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2 animate-fadeIn">
              <AlertCircle size={15} className="shrink-0 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700 flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              <span>{authSuccess}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-3 text-stone-400" />
                <input
                  type="text"
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-stone-50/50"
                  placeholder="Enter administrator username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-stone-400" />
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-300 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-stone-50/50"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 transition cursor-pointer p-0.5 rounded"
                  title={showLoginPassword ? 'Hide Password' : 'Show Password'}
                >
                  {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full mt-2 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-xs font-bold text-white transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              {authLoading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <ShieldCheck size={16} className="text-amber-400" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED DASHBOARD VIEW ---
  return (
    <div className="min-h-screen bg-stone-100/70 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* TOP ADMIN BAR */}
        <header className="bg-stone-900 text-white rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-stone-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-serif font-bold text-white tracking-tight">Admin Control Center</h1>
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Active Session
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                Logged in as <span className="text-amber-300 font-semibold">{adminUser.username}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => refreshSiteConfig()}
              className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold flex items-center gap-1.5 border border-stone-700 transition cursor-pointer"
              title="Refresh Config Data"
            >
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>

            <button
              onClick={() => {
                setNewUsername(adminUser.username);
                setChangeUserModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold flex items-center gap-1.5 border border-amber-500/30 transition cursor-pointer"
            >
              <Key size={13} />
              <span>Change Password</span>
            </button>

            <button
              onClick={() => setAddAdminModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold flex items-center gap-1.5 border border-stone-700 transition cursor-pointer"
            >
              <UserPlus size={13} className="text-amber-400" />
              <span>Add Admin</span>
            </button>

            <button
              onClick={logout}
              className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold flex items-center gap-1.5 border border-rose-500/30 transition cursor-pointer"
            >
              <LogOut size={13} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* NAVIGATION TABS */}
        <div className="flex items-center gap-2 border-b border-stone-200/80 pb-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'System Overview', icon: Globe },
            { id: 'templates', label: 'Template Studio', icon: Layout },
            { id: 'branding', label: 'Logo & Favicon Branding', icon: Palette },
            { id: 'elements', label: 'Elements & Stickers', icon: Sparkles },
            { id: 'admins', label: 'Admin Accounts', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white shadow-md'
                    : 'bg-white/80 text-stone-600 hover:bg-white hover:text-stone-900 border border-stone-200/60'
                }`}
              >
                <Icon size={14} className={active ? 'text-amber-400' : 'text-stone-400'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Shared Cards</span>
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                    <FileText size={18} />
                  </div>
                </div>
                <div className="text-3xl font-serif font-bold text-stone-900">
                  {siteConfig.stats?.totalSharedCards ?? 0}
                </div>
                <p className="text-[11px] text-stone-500 mt-1">Cards customized & shared by users</p>
              </div>

              <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Custom Templates</span>
                  <div className="p-2 rounded-xl bg-indigo-100 text-indigo-800">
                    <Layout size={18} />
                  </div>
                </div>
                <div className="text-3xl font-serif font-bold text-stone-900">
                  {siteConfig.templates.length}
                </div>
                <p className="text-[11px] text-stone-500 mt-1">Admin created visual card templates</p>
              </div>

              <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Custom Elements</span>
                  <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                    <Sparkles size={18} />
                  </div>
                </div>
                <div className="text-3xl font-serif font-bold text-stone-900">
                  {siteConfig.elements.length}
                </div>
                <p className="text-[11px] text-stone-500 mt-1">Uploaded stickers & graphics</p>
              </div>

              <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Admin Accounts</span>
                  <div className="p-2 rounded-xl bg-rose-100 text-rose-800">
                    <Users size={18} />
                  </div>
                </div>
                <div className="text-3xl font-serif font-bold text-stone-900">
                  {adminList.length || 1}
                </div>
                <p className="text-[11px] text-stone-500 mt-1">Authorized system administrators</p>
              </div>
            </div>

            {/* Quick Feature Guide Box */}
            <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <Settings size={18} className="text-amber-600" />
                <span>Admin Capabilities & Customization Options</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80">
                  <h3 className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                    <Layout size={14} className="text-amber-600" />
                    <span>Visual Template Studio</span>
                  </h3>
                  <p className="text-stone-600 leading-relaxed">
                    Build templates with direct background image uploads, custom stickers, headline typography, and audio soundtracks.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80">
                  <h3 className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                    <Palette size={14} className="text-amber-600" />
                    <span>Branding & Favicon</span>
                  </h3>
                  <p className="text-stone-600 leading-relaxed">
                    Upload image or vector SVG files to customize the website logo and browser tab icon in real-time.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80">
                  <h3 className="font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                    <Users size={14} className="text-amber-600" />
                    <span>Admin Accounts</span>
                  </h3>
                  <p className="text-stone-600 leading-relaxed">
                    Update current credentials or invite additional administrators to help manage content and templates.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TEMPLATE STUDIO (VISUAL TEMPLATE MANAGER) */}
        {activeTab === 'templates' && (
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-150 pb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                  <Layout size={20} className="text-amber-600" />
                  <span>Card Template Studio</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Design and publish card templates with direct photo uploads, stickers, custom typography, and ambient music.
                </p>
              </div>
              <button
                onClick={openNewTemplateStudio}
                className="px-5 py-2.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shadow-md transition flex items-center gap-2 cursor-pointer shrink-0 active:scale-95"
              >
                <Plus size={16} className="text-amber-400" />
                <span>Open Visual Template Builder</span>
              </button>
            </div>

            {/* Custom Admin Templates Grid */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-4 flex items-center justify-between">
                <span>Published Admin Templates ({siteConfig.templates.length})</span>
                <span className="text-[11px] font-normal text-stone-400 lowercase">Available instantly in template catalog</span>
              </h3>

              {siteConfig.templates.length === 0 ? (
                <div className="p-12 rounded-3xl bg-stone-50 border border-dashed border-stone-300 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 mx-auto flex items-center justify-center">
                    <ImageIcon size={24} />
                  </div>
                  <h4 className="text-sm font-bold text-stone-800">No Custom Templates Yet</h4>
                  <p className="text-xs text-stone-500 max-w-md mx-auto">
                    Click "Open Visual Template Builder" to create custom card templates with direct image uploads and tailored text styling.
                  </p>
                  <button
                    onClick={openNewTemplateStudio}
                    className="mt-2 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus size={14} className="text-amber-400" />
                    <span>Create First Template</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {siteConfig.templates.map((tpl: any) => {
                    const bgImg = tpl.design?.backgroundImage;
                    const bgColor = tpl.design?.backgroundColor || '#ffffff';
                    const elements = tpl.design?.elements || [];
                    const headline = elements.find((e: any) => e.type === 'text' && e.id === 'tpl_txt_1')?.text || tpl.title;

                    return (
                      <div
                        key={tpl.id}
                        className="border border-stone-200/90 rounded-3xl bg-stone-50/60 hover:bg-white transition shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden group"
                      >
                        {/* Preview Top Box */}
                        <div
                          className="h-36 w-full relative p-4 flex flex-col justify-center items-center text-center bg-cover bg-center border-b border-stone-200/60"
                          style={{
                            backgroundColor: bgColor,
                            backgroundImage: bgImg ? `url(${bgImg})` : undefined
                          }}
                        >
                          {/* Dim overlay if background image exists for text contrast */}
                          {bgImg && <div className="absolute inset-0 bg-black/25 rounded-t-3xl" />}
                          <span
                            className={`relative z-10 font-serif font-bold text-base px-3 py-1 rounded-lg ${
                              bgImg ? 'text-white drop-shadow-md' : 'text-stone-900'
                            }`}
                          >
                            {headline}
                          </span>
                          <span className="absolute top-3 right-3 z-10 text-[9px] font-bold px-2 py-0.5 rounded-full bg-stone-900/80 text-amber-300 backdrop-blur-xs uppercase tracking-wider">
                            {tpl.occasion}
                          </span>
                        </div>

                        {/* Card Info Details */}
                        <div className="p-4 space-y-3">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="text-sm font-bold text-stone-900">{tpl.title}</h4>
                              <span className="text-[10px] text-stone-400 font-mono">{tpl.tag || 'Custom'}</span>
                            </div>
                            <p className="text-xs text-stone-500 line-clamp-2">{tpl.description}</p>
                          </div>

                          <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between">
                            <button
                              onClick={() => openEditTemplateStudio(tpl)}
                              className="text-stone-700 hover:text-stone-950 text-xs font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200/70 hover:bg-stone-200 transition cursor-pointer"
                            >
                              <Edit2 size={12} className="text-amber-600" />
                              <span>Edit Design</span>
                            </button>

                            <button
                              onClick={() => handleDeleteTemplate(tpl.id)}
                              className="text-rose-600 hover:text-rose-800 text-xs font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            >
                              <Trash2 size={12} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: BRANDING (LOGO & FAVICON) */}
        {activeTab === 'branding' && (
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-lg font-serif font-bold text-stone-900">Website Logo & Favicon Customization</h2>
              <p className="text-xs text-stone-500 mt-1">
                Customize the global header logo and browser favicon. You can upload image files directly or paste custom vector SVG code.
              </p>
            </div>

            {brandingStatus && (
              <div
                className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
                  brandingStatus.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {brandingStatus.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{brandingStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleSaveBranding} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                    Website Name / Title
                  </label>
                  <input
                    type="text"
                    value={siteNameInput}
                    onChange={(e) => setSiteNameInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-xs text-stone-900 focus:ring-2 focus:ring-amber-500"
                    placeholder="PreciousWishes"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={taglineInput}
                    onChange={(e) => setTaglineInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-xs text-stone-900 focus:ring-2 focus:ring-amber-500"
                    placeholder="Digital Greeting Cards & Personalized Wishes"
                  />
                </div>
              </div>

              {/* LOGO SECTION */}
              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 flex items-center gap-2">
                    <ImageIcon size={16} className="text-amber-600" />
                    <span>Website Logo (Header & Footer)</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shadow-xs">
                      <Upload size={13} className="text-amber-600" />
                      <span>Upload Logo File</span>
                      <input type="file" accept=".svg,image/*" onChange={handleLogoFileUpload} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={() => setLogoSvgInput('')}
                      className="px-2.5 py-1.5 rounded-xl text-stone-500 hover:text-stone-900 text-xs cursor-pointer"
                    >
                      Reset Default
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Custom Logo SVG Code / Base64 Image URL
                  </label>
                  <textarea
                    rows={3}
                    value={logoSvgInput}
                    onChange={(e) => setLogoSvgInput(e.target.value)}
                    placeholder="Paste SVG code (<svg ...>), Base64 Data URL, or upload file directly above"
                    className="w-full p-3 rounded-xl border border-stone-300 font-mono text-[11px] text-stone-800 bg-white focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Live Logo Preview */}
                <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-center gap-4">
                  <span className="text-xs font-bold text-stone-500">Live Preview:</span>
                  <div className="flex items-center gap-3 p-2 px-4 rounded-xl bg-stone-900 text-white">
                    {logoSvgInput.trim() ? (
                      logoSvgInput.trim().startsWith('<svg') ? (
                        <div
                          className="w-10 h-8 flex items-center justify-center"
                          dangerouslySetInnerHTML={{ __html: logoSvgInput }}
                        />
                      ) : (
                        <img src={logoSvgInput} alt="Logo Preview" className="w-10 h-8 object-contain" />
                      )
                    ) : (
                      <CatHeartLogo size={36} />
                    )}
                    <span className="font-serif font-bold text-sm tracking-tight">
                      {siteNameInput || 'PreciousWishes'}
                    </span>
                  </div>
                </div>
              </div>

              {/* FAVICON SECTION */}
              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 flex items-center gap-2">
                    <Globe size={16} className="text-amber-600" />
                    <span>Browser Favicon (1:1 Ratio)</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shadow-xs">
                      <Upload size={13} className="text-amber-600" />
                      <span>Upload Favicon File</span>
                      <input type="file" accept=".svg,image/*" onChange={handleFaviconFileUpload} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={() => setFaviconSvgInput('')}
                      className="px-2.5 py-1.5 rounded-xl text-stone-500 hover:text-stone-900 text-xs cursor-pointer"
                    >
                      Reset Default
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Custom Favicon SVG Code / Image URL
                  </label>
                  <textarea
                    rows={3}
                    value={faviconSvgInput}
                    onChange={(e) => setFaviconSvgInput(e.target.value)}
                    placeholder="Paste 1:1 SVG code or URL, or upload file directly above"
                    className="w-full p-3 rounded-xl border border-stone-300 font-mono text-[11px] text-stone-800 bg-white focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Live Favicon Preview */}
                <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-center gap-4">
                  <span className="text-xs font-bold text-stone-500">Browser Tab Preview:</span>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-200 text-stone-800 text-xs font-medium border border-stone-300">
                    {faviconSvgInput.trim() ? (
                      faviconSvgInput.trim().startsWith('<svg') ? (
                        <div
                          className="w-4 h-4 flex items-center justify-center shrink-0"
                          dangerouslySetInnerHTML={{ __html: faviconSvgInput }}
                        />
                      ) : (
                        <img src={faviconSvgInput} alt="Favicon Preview" className="w-4 h-4 object-contain shrink-0" />
                      )
                    ) : (
                      <img src="/favicon.svg" alt="Default Favicon" className="w-4 h-4 shrink-0" />
                    )}
                    <span>{siteNameInput || 'PreciousWishes'}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-xs font-bold text-white shadow-md active:scale-98 transition flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 size={16} className="text-amber-400" />
                  <span>Save Branding Changes</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: ELEMENTS & STICKERS */}
        {activeTab === 'elements' && (
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-stone-900">Custom Elements & Stickers</h2>
                <p className="text-xs text-stone-500 mt-1">
                  Upload custom stickers, images, or emojis for users to pick in the card editor workspace.
                </p>
              </div>
              <button
                onClick={() => setNewElemModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shadow-sm transition flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Plus size={16} className="text-amber-400" />
                <span>Add Custom Sticker / Element</span>
              </button>
            </div>

            {/* Custom Elements List */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                Custom Uploaded Elements ({siteConfig.elements.length})
              </h3>

              {siteConfig.elements.length === 0 ? (
                <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-stone-300 text-center text-xs text-stone-500">
                  No custom stickers added yet. Click "Add Custom Sticker" to upload custom image files or icons.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {siteConfig.elements.map((elem: any) => (
                    <div
                      key={elem.id}
                      className="p-3 border border-stone-200 rounded-2xl bg-stone-50/80 hover:bg-white transition flex flex-col items-center justify-between text-center space-y-2"
                    >
                      <div className="text-3xl my-1 flex items-center justify-center h-12">
                        {elem.imageSrc ? (
                          <img src={elem.imageSrc} alt={elem.label} className="h-10 w-10 object-contain" />
                        ) : (
                          <span>{elem.emoji || '✨'}</span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-stone-800 truncate max-w-full">
                        {elem.label}
                      </span>
                      <button
                        onClick={() => handleDeleteElement(elem.id)}
                        className="text-rose-600 hover:text-rose-800 text-[10px] font-semibold flex items-center gap-0.5 cursor-pointer"
                      >
                        <Trash2 size={11} />
                        <span>Remove</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: ADMIN ACCOUNTS */}
        {activeTab === 'admins' && (
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                  <span>Admin Account Management</span>
                  {adminUser?.isSuperAdmin && (
                    <span className="text-[10px] bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full font-bold shadow-xs uppercase tracking-wider">
                      Super Admin Mode
                    </span>
                  )}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Manage administrator credentials, global access permissions, and roles in real time.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (adminUser) {
                      setTargetEditAdmin(adminList.find((a) => a.username === adminUser.username) || { id: adminUser.id || 'admin_root', username: adminUser.username, isSuperAdmin: adminUser.isSuperAdmin });
                      setNewUsername(adminUser.username);
                      setChangeUserModalOpen(true);
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Key size={14} />
                  <span>My Password</span>
                </button>
                {(adminUser?.isSuperAdmin || adminUser?.canCreateAdmins) && (
                  <button
                    onClick={() => setAddAdminModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <UserPlus size={14} className="text-amber-400" />
                    <span>Add New Admin</span>
                  </button>
                )}
              </div>
            </div>

            {/* Admin Table */}
            <div className="overflow-x-auto border border-stone-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-100 text-stone-700 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5">Username & Role</th>
                    <th className="p-3.5">Account ID</th>
                    <th className="p-3.5">Creation Rights</th>
                    <th className="p-3.5">Created Date</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {adminList.map((usr) => {
                    const isRowSuper = usr.username === 'admin' || usr.isSuperAdmin;
                    const isLoggedSuper = adminUser?.username === 'admin' || adminUser?.isSuperAdmin;
                    return (
                      <tr key={usr.id} className="hover:bg-stone-50 transition">
                        <td className="p-3.5 font-bold text-stone-900 flex items-center gap-2">
                          <User size={14} className={isRowSuper ? "text-amber-600" : "text-stone-500"} />
                          <span
                            onClick={() => {
                              if (isLoggedSuper || usr.username === adminUser?.username) {
                                setTargetEditAdmin(usr);
                                setNewUsername(usr.username);
                                setChangeUserModalOpen(true);
                              }
                            }}
                            className={`font-semibold ${isLoggedSuper ? 'hover:underline cursor-pointer text-amber-900' : ''}`}
                            title={isLoggedSuper ? `Click to change password for ${usr.username}` : undefined}
                          >
                            {usr.username}
                          </span>
                          {isRowSuper ? (
                            <span className="text-[9px] bg-amber-500 text-white px-2 py-0.5 rounded-full font-bold shadow-xs">
                              Super Admin
                            </span>
                          ) : (
                            <span className="text-[9px] bg-stone-100 text-stone-600 border border-stone-200 px-1.5 py-0.5 rounded font-medium">
                              Admin
                            </span>
                          )}
                          {usr.username === adminUser?.username && (
                            <span className="text-[9px] bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded font-bold">
                              You
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 font-mono text-[11px] text-stone-500">{usr.id}</td>
                        <td className="p-3.5">
                          {isRowSuper ? (
                            <span className="text-[10px] text-amber-800 font-bold bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                              Full Permission
                            </span>
                          ) : isLoggedSuper ? (
                            <button
                              onClick={() => handleToggleAdminCreationAccess(usr)}
                              className={`px-2.5 py-1 rounded-lg font-bold text-[10px] transition cursor-pointer flex items-center gap-1 ${
                                usr.canCreateAdmins
                                  ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200 border border-emerald-300'
                                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-300'
                              }`}
                              title="Click to toggle whether this admin can create other admins"
                            >
                              <span>{usr.canCreateAdmins ? '✓ Allowed to Add Admins' : '✕ No Creation Rights'}</span>
                            </button>
                          ) : (
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${usr.canCreateAdmins ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-500'}`}>
                              {usr.canCreateAdmins ? 'Allowed' : 'Restricted'}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-stone-500">
                          {usr.createdAt ? new Date(usr.createdAt).toLocaleDateString() : 'Initial'}
                        </td>
                        <td className="p-3.5 text-right flex items-center justify-end gap-2">
                          {(isLoggedSuper || usr.username === adminUser?.username) && (
                            <button
                              onClick={() => {
                                setTargetEditAdmin(usr);
                                setNewUsername(usr.username);
                                setChangeUserModalOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[11px] inline-flex items-center gap-1.5 transition cursor-pointer border border-amber-200/60"
                              title={`Change password for ${usr.username}`}
                            >
                              <Key size={13} className="text-amber-600" />
                              <span>Change Password</span>
                            </button>
                          )}
                          {!isRowSuper && isLoggedSuper && (
                            <button
                              onClick={() => handleDeleteAdmin(usr.id, usr.username)}
                              className="p-1.5 rounded-xl text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition cursor-pointer"
                              title={`Delete admin account ${usr.username}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* --- FULLSCREEN MODAL: VISUAL TEMPLATE DESIGN STUDIO --- */}
      {tplStudioOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-5xl bg-white border border-stone-200 rounded-3xl p-6 shadow-2xl space-y-6 animate-fadeIn my-4 max-h-[92vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                  <Layout size={22} className="text-amber-600" />
                  <span>{editingTplId ? 'Edit Card Template Design' : 'Interactive Card Design Studio'}</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Upload custom background images, attach graphic stickers, edit headline fonts, and select music tracks.
                </p>
              </div>
              <button
                onClick={() => setTplStudioOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center font-bold text-sm cursor-pointer transition"
              >
                ✕
              </button>
            </div>

            {tplStatus && (
              <div
                className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
                  tplStatus.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {tplStatus.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{tplStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleSaveTemplateStudio} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* LEFT COLUMN: DESIGN CONTROLS (7 Cols) */}
                <div className="lg:col-span-7 space-y-5 text-xs">
                  
                  {/* METADATA SECTION */}
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <h4 className="font-bold uppercase tracking-wider text-[11px] text-stone-700 flex items-center gap-1.5">
                      <FileText size={14} className="text-amber-600" />
                      <span>Template Information</span>
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">Title</label>
                        <input
                          type="text"
                          required
                          value={tplTitle}
                          onChange={(e) => setTplTitle(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:ring-2 focus:ring-amber-500"
                          placeholder="e.g. Elegant Floral Birthday"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">Occasion</label>
                        <select
                          value={tplOccasion}
                          onChange={(e) => setTplOccasion(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:ring-2 focus:ring-amber-500"
                        >
                          {OCCASIONS_LIST.map((occ) => (
                            <option key={occ.id} value={occ.id}>
                              {occ.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">Category Tag</label>
                        <input
                          type="text"
                          value={tplTag}
                          onChange={(e) => setTplTag(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:ring-2 focus:ring-amber-500"
                          placeholder="e.g. Featured, Luxury, Floral"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">Description</label>
                        <input
                          type="text"
                          value={tplDesc}
                          onChange={(e) => setTplDesc(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 focus:ring-2 focus:ring-amber-500"
                          placeholder="Short summary"
                        />
                      </div>
                    </div>
                  </div>

                  {/* BACKGROUND PHOTO & COLOR */}
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <h4 className="font-bold uppercase tracking-wider text-[11px] text-stone-700 flex items-center gap-1.5">
                      <ImageIcon size={14} className="text-amber-600" />
                      <span>Direct Background Image Upload & Colors</span>
                    </h4>

                    {/* Direct Image File Upload */}
                    <div className="flex items-center gap-3">
                      <label className="flex-1 px-4 py-2.5 rounded-xl border border-dashed border-amber-400 bg-amber-50/50 hover:bg-amber-100/60 text-amber-900 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs">
                        <Upload size={15} className="text-amber-600" />
                        <span>Upload Background Photo File</span>
                        <input type="file" accept="image/*" onChange={handleDirectBgUpload} className="hidden" />
                      </label>

                      {tplBgImage && (
                        <button
                          type="button"
                          onClick={() => setTplBgImage('')}
                          className="px-3 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-600 hover:text-stone-900 font-semibold cursor-pointer text-xs"
                        >
                          Clear Image
                        </button>
                      )}
                    </div>

                    {/* Or URL input */}
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                        Or Image URL
                      </label>
                      <input
                        type="text"
                        value={tplBgImage}
                        onChange={(e) => setTplBgImage(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-mono text-[11px] text-stone-800"
                        placeholder="https://images.unsplash.com/... or Data URL"
                      />
                    </div>

                    {/* Background Color, Gradients & Pattern Studio */}
                    <div className="pt-2 border-t border-stone-200">
                      <label className="block text-[11px] font-bold text-stone-700 mb-2 uppercase tracking-wider font-mono">
                        Template Theme, Hex Colors, Gradients & Grids
                      </label>
                      <ColorAndStyleStudio
                        design={{
                          occasion: tplOccasion as any,
                          backgroundColor: tplBgColor,
                          backgroundGradient: tplBgGradient,
                          backgroundPattern: tplBgPattern,
                          backgroundImage: tplBgImage,
                          elements: []
                        }}
                        onChangeDesign={(updated) => {
                          if (updated.backgroundColor !== undefined) setTplBgColor(updated.backgroundColor);
                          if (updated.backgroundGradient !== undefined) setTplBgGradient(updated.backgroundGradient);
                          if (updated.backgroundPattern !== undefined) setTplBgPattern(updated.backgroundPattern);
                          if (updated.backgroundImage !== undefined) setTplBgImage(updated.backgroundImage || '');
                        }}
                      />
                    </div>
                  </div>

                  {/* STICKERS & GRAPHICS UPLOAD */}
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold uppercase tracking-wider text-[11px] text-stone-700 flex items-center gap-1.5">
                        <Sparkles size={14} className="text-amber-600" />
                        <span>Add Direct Stickers / Graphic Photos ({tplStickers.length})</span>
                      </h4>
                      <label className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs hover:bg-stone-800 transition">
                        <Upload size={13} className="text-amber-400" />
                        <span>Upload Sticker Image</span>
                        <input type="file" accept="image/*" onChange={handleDirectStickerUpload} className="hidden" />
                      </label>
                    </div>

                    {tplStickers.length === 0 ? (
                      <p className="text-[11px] text-stone-500 italic">
                        No graphic stickers added yet. Upload custom PNG/JPEG icons or logos to place directly on the card canvas.
                      </p>
                    ) : (
                      <div className="flex items-center gap-3 overflow-x-auto pb-1">
                        {tplStickers.map((stk, idx) => (
                          <div
                            key={stk.id}
                            className="flex items-center gap-2 p-2 rounded-xl bg-white border border-stone-200 shrink-0 shadow-xs"
                          >
                            <img src={stk.imageSrc} alt="Sticker" className="w-8 h-8 object-contain" />
                            <div className="text-[10px]">
                              <p className="font-bold text-stone-800 truncate max-w-[80px]">{stk.label || `Sticker ${idx + 1}`}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTplStickers((prev) => prev.filter((s) => s.id !== stk.id))}
                              className="text-rose-500 hover:text-rose-700 p-1 font-bold"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* TYPOGRAPHY & MESSAGE SECTION */}
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <h4 className="font-bold uppercase tracking-wider text-[11px] text-stone-700 flex items-center gap-1.5">
                      <Type size={14} className="text-amber-600" />
                      <span>Typography & Messages</span>
                    </h4>

                    {/* Headline Text */}
                    <div className="space-y-2">
                      <label className="block font-semibold text-stone-700">Headline Text</label>
                      <input
                        type="text"
                        value={tplHeadline}
                        onChange={(e) => setTplHeadline(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-bold text-stone-900"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={tplHeadlineFont}
                          onChange={(e) => setTplHeadlineFont(e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-stone-300 bg-white text-[11px]"
                        >
                          <option value="font-serif">Serif Elegant</option>
                          <option value="font-sans">Modern Sans</option>
                          <option value="font-mono">Classic Mono</option>
                        </select>
                        <input
                          type="color"
                          value={tplHeadlineColor}
                          onChange={(e) => setTplHeadlineColor(e.target.value)}
                          className="w-full h-8 rounded-lg cursor-pointer border border-stone-300 p-0.5"
                        />
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-stone-500">Size:</span>
                          <input
                            type="number"
                            min={18}
                            max={60}
                            value={tplHeadlineSize}
                            onChange={(e) => setTplHeadlineSize(Number(e.target.value))}
                            className="w-16 px-2 py-1 rounded-lg border border-stone-300 text-[11px] text-center"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Subtext Message */}
                    <div className="space-y-2 pt-2 border-t border-stone-200">
                      <label className="block font-semibold text-stone-700">Subtext Message</label>
                      <textarea
                        rows={2}
                        value={tplSubtext}
                        onChange={(e) => setTplSubtext(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-stone-800"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={tplSubtextFont}
                          onChange={(e) => setTplSubtextFont(e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-stone-300 bg-white text-[11px]"
                        >
                          <option value="font-sans">Modern Sans</option>
                          <option value="font-serif">Serif Elegant</option>
                          <option value="font-mono">Classic Mono</option>
                        </select>
                        <input
                          type="color"
                          value={tplSubtextColor}
                          onChange={(e) => setTplSubtextColor(e.target.value)}
                          className="w-full h-8 rounded-lg cursor-pointer border border-stone-300 p-0.5"
                        />
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-stone-500">Size:</span>
                          <input
                            type="number"
                            min={12}
                            max={32}
                            value={tplSubtextSize}
                            onChange={(e) => setTplSubtextSize(Number(e.target.value))}
                            className="w-16 px-2 py-1 rounded-lg border border-stone-300 text-[11px] text-center"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* MUSIC TRACK */}
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                    <h4 className="font-bold uppercase tracking-wider text-[11px] text-stone-700 flex items-center gap-1.5">
                      <Music size={14} className="text-amber-600" />
                      <span>Audio Music Soundtrack</span>
                    </h4>
                    <select
                      value={tplMusic}
                      onChange={(e) => setTplMusic(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-medium"
                    >
                      {AUDIO_TRACKS.map((trk) => (
                        <option key={trk.id} value={trk.id}>
                          {trk.title} ({trk.category})
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* RIGHT COLUMN: LIVE CANVAS PREVIEW (5 Cols) */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="sticky top-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Eye size={15} className="text-amber-600" />
                        <span>Live Card Studio Preview</span>
                      </h4>
                      <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                        1:1 Realtime Canvas
                      </span>
                    </div>

                    {/* LIVE CANVAS CONTAINER */}
                    <div
                      className="w-full aspect-[4/3] rounded-3xl p-6 shadow-xl relative overflow-hidden border-2 border-stone-300 flex flex-col justify-between items-center text-center transition-all"
                      style={{
                        backgroundColor: tplBgColor,
                        background: tplBgImage
                          ? `url(${tplBgImage}) center/cover`
                          : tplBgGradient || tplBgColor
                      }}
                    >
                      {/* Pattern Overlay */}
                      {tplBgPattern && tplBgPattern !== 'none' && (
                        <div className={`absolute inset-0 pointer-events-none pattern-${tplBgPattern}`} />
                      )}

                      {/* Dark overlay if photo is background */}
                      {tplBgImage && <div className="absolute inset-0 bg-black/25 pointer-events-none" />}

                      {/* Headline */}
                      <div className="z-10 mt-4 w-full px-2">
                        <h2
                          className={`${tplHeadlineFont} font-bold transition-all drop-shadow-xs`}
                          style={{
                            color: tplHeadlineColor,
                            fontSize: `${Math.min(tplHeadlineSize, 28)}px`,
                            lineHeight: 1.2
                          }}
                        >
                          {tplHeadline}
                        </h2>
                      </div>

                      {/* Stickers / Image Graphics */}
                      {tplStickers.length > 0 && (
                        <div className="z-10 flex items-center justify-center gap-3 my-2 flex-wrap max-w-full">
                          {tplStickers.map((s) => (
                            <img
                              key={s.id}
                              src={s.imageSrc}
                              alt="Sticker"
                              className="object-contain drop-shadow-md"
                              style={{ width: `${s.size}px`, height: `${s.size}px` }}
                            />
                          ))}
                        </div>
                      )}

                      {/* Subtext Message */}
                      <div className="z-10 mb-4 w-full px-3">
                        <p
                          className={`${tplSubtextFont} font-medium leading-relaxed transition-all drop-shadow-xs`}
                          style={{
                            color: tplSubtextColor,
                            fontSize: `${Math.min(tplSubtextSize, 16)}px`
                          }}
                        >
                          {tplSubtext}
                        </p>
                      </div>

                      {/* Footer Badge */}
                      <div className="z-10 absolute bottom-2 right-3 text-[9px] font-mono text-stone-400 opacity-70">
                        PreciousWishes Template
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setTplStudioOpen(false)}
                        className="flex-1 py-3 rounded-2xl border border-stone-300 text-stone-700 hover:bg-stone-100 font-bold text-xs cursor-pointer text-center"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="flex-2 py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 size={16} className="text-amber-400" />
                        <span>{editingTplId ? 'Save Template Changes' : 'Publish Custom Template'}</span>
                      </button>
                    </div>

                  </div>
                </div>

              </div>
            </form>

          </div>
        </div>
      )}

      {/* MODAL: Change Credentials */}
      {changeUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white border border-stone-200 rounded-3xl p-6 shadow-2xl space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <Key size={18} className="text-amber-600" />
                <span>Change Password for '{targetEditAdmin?.username || adminUser?.username || 'Admin'}'</span>
              </h3>
              <button
                onClick={() => setChangeUserModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {changeCredStatus && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  changeCredStatus.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {changeCredStatus.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{changeCredStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleChangeCredentials} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500"
                  placeholder="Keep current or enter new"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 pr-10 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500"
                    placeholder="Enter new strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-2 text-stone-400 hover:text-stone-700 transition cursor-pointer p-0.5 rounded"
                    title={showNewPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChangeUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs font-bold shadow transition cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add New Admin Account */}
      {addAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white border border-stone-200 rounded-3xl p-6 shadow-2xl space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <UserPlus size={18} className="text-amber-600" />
                <span>Add New Admin User</span>
              </h3>
              <button
                onClick={() => setAddAdminModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {addAdminStatus && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  addAdminStatus.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {addAdminStatus.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{addAdminStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  New Admin Username
                </label>
                <input
                  type="text"
                  required
                  value={addAdminUsername}
                  onChange={(e) => setAddAdminUsername(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500"
                  placeholder="e.g. manager"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showAddAdminPassword ? 'text' : 'password'}
                    required
                    value={addAdminPassword}
                    onChange={(e) => setAddAdminPassword(e.target.value)}
                    className="w-full px-3.5 pr-10 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500"
                    placeholder="Set password for new admin"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddAdminPassword(!showAddAdminPassword)}
                    className="absolute right-3 top-2 text-stone-400 hover:text-stone-700 transition cursor-pointer p-0.5 rounded"
                    title={showAddAdminPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showAddAdminPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddAdminModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs font-bold shadow transition cursor-pointer"
                >
                  Create Admin Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add New Custom Element / Sticker */}
      {newElemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white border border-stone-200 rounded-3xl p-6 shadow-2xl space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <Sparkles size={18} className="text-amber-600" />
                <span>Add Custom Element / Sticker</span>
              </h3>
              <button
                onClick={() => setNewElemModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {elemStatus && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  elemStatus.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {elemStatus.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{elemStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleCreateElement} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Element Label
                </label>
                <input
                  type="text"
                  required
                  value={elemLabel}
                  onChange={(e) => setElemLabel(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500"
                  placeholder="e.g. Gold Crown or Party Popper"
                />
              </div>

              {/* Direct File Upload for Custom Sticker / Graphic */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <label className="block font-bold text-stone-700 uppercase tracking-wider">
                  Direct Graphic / Sticker Image Upload
                </label>
                <div className="flex items-center gap-2">
                  <label className={`flex-1 px-3 py-2 rounded-xl bg-white border border-stone-300 text-stone-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs ${elemUploading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-stone-100 cursor-pointer'}`}>
                    <Upload size={14} className="text-amber-600" />
                    <span>{elemUploading ? 'Compressing Image...' : 'Upload Image File'}</span>
                    <input type="file" accept="image/*" disabled={elemUploading} onChange={handleElementImageUpload} className="hidden" />
                  </label>
                  {elemImageSrc && (
                    <button
                      type="button"
                      onClick={() => setElemImageSrc('')}
                      className="px-2.5 py-2 rounded-xl text-stone-500 hover:text-stone-800 text-xs font-semibold cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {elemUploading && (
                  <div className="text-[11px] text-amber-700 font-medium flex items-center gap-1.5 animate-pulse">
                    <RefreshCw size={12} className="animate-spin" />
                    <span>Compressing image to optimal web format...</span>
                  </div>
                )}
                {elemImageSrc && !elemUploading && (
                  <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-stone-200">
                    <img src={elemImageSrc} alt="Sticker Preview" className="w-8 h-8 object-contain" />
                    <span className="text-[10px] text-emerald-700 font-semibold truncate">✓ Image processed and attached</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Or Emoji Icon
                  </label>
                  <input
                    type="text"
                    value={elemEmoji}
                    onChange={(e) => setElemEmoji(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-lg text-center focus:ring-2 focus:ring-amber-500"
                    placeholder="👑"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={elemCategory}
                    onChange={(e) => setElemCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="birthday">Birthday</option>
                    <option value="wedding">Wedding</option>
                    <option value="pets">Pets</option>
                    <option value="general">General</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Or Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={elemImageSrc}
                  onChange={(e) => setElemImageSrc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 font-mono text-[11px] focus:ring-2 focus:ring-amber-500"
                  placeholder="https://... or Data URL"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewElemModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={elemUploading || elemSubmitting}
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-50 font-bold shadow transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  {elemSubmitting && <RefreshCw size={14} className="animate-spin" />}
                  <span>{elemSubmitting ? 'Saving...' : 'Save Element'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
