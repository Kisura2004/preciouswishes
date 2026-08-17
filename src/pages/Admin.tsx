import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  Key,
  Layout,
  Palette,
  Smile,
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
  RotateCcw,
  Copy,
  Heart,
  Sparkles,
  Search,
  Filter
} from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { ColorAndStyleStudio } from '../components/ColorAndStyleStudio';
import { CatHeartLogo } from '../components/CatHeartLogo';
import { OCCASIONS_LIST, PRESET_GRADIENTS, STICKERS_GALLERY, RATIO_PROFILES, FONTS_LIST } from '../constants';
import { db, doc, getDoc, setDoc, deleteDoc, collection, getDocs, onSnapshot } from '../lib/firebase';
import { compressImageBase64, compressFaviconBase64 } from '../utils';
import CardWorkspace from '../components/CardWorkspace';
import CardOpeningSimulation from '../components/CardOpeningSimulation';
import { RatioIcon } from '../components/RatioIcon';
import { CardDesign, CardElement } from '../types';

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
  const { siteConfig, refreshSiteConfig, updateFavicon } = useSiteConfig();

  // Auth State (Clean login without public credential disclosures)
  const [token, setToken] = useState<string>(() => localStorage.getItem('preciouswishes_admin_token') || '');
  const [adminUser, setAdminUser] = useState<{ id?: string; username: string; isSuperAdmin?: boolean; canCreateAdmins?: boolean } | null>(null);
  const [loginUsername, setLoginUsername] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [authSuccess, setAuthSuccess] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // Tab Navigation: 'overview' | 'branding' | 'templates' | 'gallery' | 'elements' | 'admins'
  const [activeTab, setActiveTab] = useState<'overview' | 'branding' | 'templates' | 'gallery' | 'elements' | 'admins'>('overview');

  // Gallery Cards Live State
  const [galleryCards, setGalleryCards] = useState<any[]>([]);
  const [galleryFilter, setGalleryFilter] = useState<string>('all');
  const [gallerySearch, setGallerySearch] = useState<string>('');
  const [publishToGallery, setPublishToGallery] = useState<boolean>(true);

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
  const [tplTag, setTplTag] = useState<string>('Gallery Showcase');
  const [tplDesc, setTplDesc] = useState<string>('');
  const [tplMusic, setTplMusic] = useState<string>('birthday');
  
  // Interactive Canvas State
  const [canvasDesign, setCanvasDesign] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#fffdfa',
    backgroundGradient: 'linear-gradient(135deg, #fffdfa, #f5efe6)',
    aspectRatio: 'portrait',
    musicTrack: 'birthday',
    elements: []
  });
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [showEnvelopePreview, setShowEnvelopePreview] = useState<boolean>(false);
  const [showStickerModal, setShowStickerModal] = useState<boolean>(false);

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
          if (!usr.isSuperAdmin) {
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
    updateFavicon(faviconSvgInput);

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
          setCanvasDesign(prev => ({ ...prev, backgroundImage: compressed }));
        } catch (_) {
          setCanvasDesign(prev => ({ ...prev, backgroundImage: evt.target?.result as string }));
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
          handleAdminAddSticker(compressed, true);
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

  // --- INTERACTIVE CANVAS ELEMENT HELPERS ---
  const handleAdminAddText = () => {
    const newEl: CardElement = {
      id: 'txt_' + Date.now(),
      type: 'text',
      x: 50,
      y: 50,
      rotation: 0,
      zIndex: (canvasDesign.elements?.length || 0) + 1,
      text: 'Click to edit message',
      fontFamily: 'font-serif',
      fontSize: 24,
      color: '#1c1917',
      align: 'center'
    };
    setCanvasDesign(prev => ({
      ...prev,
      elements: [...(prev.elements || []), newEl]
    }));
    setSelectedElementId(newEl.id);
  };

  const handleAdminAddSticker = (emojiOrSrc: string, isImage = false) => {
    const newEl: CardElement = isImage ? {
      id: 'img_' + Date.now(),
      type: 'image',
      x: 50,
      y: 50,
      width: 120,
      height: 120,
      src: emojiOrSrc,
      rotation: 0,
      zIndex: (canvasDesign.elements?.length || 0) + 1
    } : {
      id: 'stk_' + Date.now(),
      type: 'sticker',
      x: 50,
      y: 50,
      src: emojiOrSrc,
      fontSize: 48,
      rotation: 0,
      zIndex: (canvasDesign.elements?.length || 0) + 1
    };
    setCanvasDesign(prev => ({
      ...prev,
      elements: [...(prev.elements || []), newEl]
    }));
    setSelectedElementId(newEl.id);
    setShowStickerModal(false);
  };

  const handleAdminStickerFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      if (evt.target?.result) {
        try {
          const compressed = await compressImageBase64(evt.target.result as string, 500);
          handleAdminAddSticker(compressed, true);
        } catch {
          handleAdminAddSticker(evt.target?.result as string, true);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdminBgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      if (evt.target?.result) {
        try {
          const compressed = await compressImageBase64(evt.target.result as string, 1200);
          setCanvasDesign(prev => ({ ...prev, backgroundImage: compressed }));
        } catch {
          setCanvasDesign(prev => ({ ...prev, backgroundImage: evt.target?.result as string }));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // --- OPEN TEMPLATE EDITOR STUDIO ---
  const openNewTemplateStudio = () => {
    setEditingTplId(null);
    setTplTitle('New Custom E-Card');
    setTplOccasion('birthday');
    setTplTag('Gallery Showcase');
    setTplDesc('Handcrafted custom card design for gallery showcase');
    setTplMusic('birthday');
    setPublishToGallery(true);

    const initialDesign: CardDesign = {
      occasion: 'birthday',
      backgroundColor: '#fffdfa',
      backgroundGradient: 'linear-gradient(135deg, #fffdfa, #f5efe6)',
      aspectRatio: 'portrait',
      musicTrack: 'birthday',
      elements: [
        {
          id: 'txt_title_' + Date.now(),
          type: 'text',
          x: 50,
          y: 28,
          rotation: 0,
          zIndex: 1,
          text: 'HAPPY BIRTHDAY',
          fontFamily: 'font-serif',
          fontSize: 32,
          color: '#1c1917',
          align: 'center',
          bold: true
        },
        {
          id: 'txt_msg_' + Date.now(),
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 2,
          text: 'Wishing you endless joy, peace, and warmth on your special day.',
          fontFamily: 'font-sans',
          fontSize: 16,
          color: '#44403c',
          align: 'center'
        },
        {
          id: 'stk_init_' + Date.now(),
          type: 'sticker',
          x: 50,
          y: 48,
          rotation: 0,
          zIndex: 3,
          src: '🎂',
          fontSize: 48
        }
      ]
    };

    setCanvasDesign(initialDesign);
    setSelectedElementId(null);
    setShowEnvelopePreview(false);
    setTplStatus(null);
    setTplStudioOpen(true);
  };

  const openEditTemplateStudio = (tpl: any) => {
    setEditingTplId(tpl.id);
    setTplTitle(tpl.title || '');
    setTplOccasion(tpl.occasion || 'birthday');
    setTplTag(tpl.tag || 'Gallery Showcase');
    setTplDesc(tpl.description || '');
    setTplMusic(tpl.design?.musicTrack || 'birthday');
    setPublishToGallery(galleryCards.some(g => g.id === tpl.id));

    if (tpl.design && Array.isArray(tpl.design.elements)) {
      setCanvasDesign({
        occasion: (tpl.occasion || tpl.design.occasion || 'birthday') as any,
        backgroundColor: tpl.design.backgroundColor || '#ffffff',
        backgroundGradient: tpl.design.backgroundGradient,
        backgroundPattern: tpl.design.backgroundPattern,
        backgroundImage: tpl.design.backgroundImage,
        aspectRatio: tpl.design.aspectRatio || 'portrait',
        musicTrack: tpl.design.musicTrack || 'birthday',
        elements: tpl.design.elements
      });
    } else {
      setCanvasDesign({
        occasion: (tpl.occasion || 'birthday') as any,
        backgroundColor: '#ffffff',
        aspectRatio: 'portrait',
        musicTrack: 'birthday',
        elements: [
          {
            id: 'txt_1',
            type: 'text',
            x: 50,
            y: 35,
            rotation: 0,
            zIndex: 1,
            text: tpl.title || 'Special Greeting',
            fontFamily: 'font-serif',
            fontSize: 32,
            color: '#1c1917',
            align: 'center',
            bold: true
          }
        ]
      });
    }

    setSelectedElementId(null);
    setShowEnvelopePreview(false);
    setTplStatus(null);
    setTplStudioOpen(true);
  };

  // --- ADD / REMOVE DIRECTLY TO PUBLIC GALLERY ---
  const handleAddToGallery = async (cardObj: any) => {
    const cardId = cardObj.id || 'card_gal_' + Date.now();
    const payload = {
      id: cardId,
      title: cardObj.title || 'Showcase E-Card',
      occasion: cardObj.occasion || 'birthday',
      description: cardObj.description || 'Curated e-card in the public gallery',
      tag: cardObj.tag || 'Gallery Showcase',
      design: cardObj.design || canvasDesign,
      createdAt: cardObj.createdAt || new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'gallery_cards', cardId), payload);
      setTplStatus({
        type: 'success',
        message: `Card "${payload.title}" successfully added to Public Gallery!`
      });
    } catch (err) {
      console.error('Add to gallery error:', err);
      setTplStatus({
        type: 'error',
        message: 'Failed to add card to Public Gallery.'
      });
    }
  };

  const handleRemoveFromGallery = async (cardId: string, title?: string) => {
    if (!window.confirm(`Remove "${title || 'this card'}" from the Public Gallery?`)) return;
    try {
      await deleteDoc(doc(db, 'gallery_cards', cardId));
      setTplStatus({
        type: 'success',
        message: 'Card removed from Public Gallery.'
      });
    } catch (err) {
      console.error('Remove from gallery error:', err);
      setTplStatus({
        type: 'error',
        message: 'Failed to remove card from Public Gallery.'
      });
    }
  };

  // --- SAVE TEMPLATE / GALLERY CARD ---
  const handleSaveTemplateStudio = async (e: React.FormEvent) => {
    e.preventDefault();
    setTplStatus(null);

    const designPayload: CardDesign = {
      ...canvasDesign,
      occasion: tplOccasion as any,
      title: tplTitle,
      musicTrack: tplMusic
    };

    let savedOnFirestore = false;
    const tplId = editingTplId || 'tpl_custom_' + Date.now();
    const newTplObj = {
      id: tplId,
      title: tplTitle,
      occasion: tplOccasion,
      description: tplDesc || 'Custom card design created in Admin Studio',
      tag: tplTag,
      design: designPayload,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'templates', tplId), newTplObj);
      if (publishToGallery) {
        await setDoc(doc(db, 'gallery_cards', tplId), newTplObj);
      } else {
        await deleteDoc(doc(db, 'gallery_cards', tplId)).catch(() => {});
      }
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
        ? (publishToGallery
            ? 'Card saved and published directly to Public Gallery & Templates!'
            : 'Card saved to Templates (not visible in public gallery).')
        : 'Card saved successfully!'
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
      await deleteDoc(doc(db, 'gallery_cards', id));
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
            const compressed = await compressFaviconBase64(event.target.result as string, 128);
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
            { id: 'gallery', label: 'Public Gallery Cards', icon: Heart },
            { id: 'branding', label: 'Logo & Favicon Branding', icon: Palette },
            { id: 'elements', label: 'Elements & Stickers', icon: Smile },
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
                    <Smile size={18} />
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
                            <div className="flex items-center justify-between mb-1 gap-2">
                              <h4 className="text-sm font-bold text-stone-900 truncate">{tpl.title}</h4>
                              {galleryCards.some((g: any) => g.id === tpl.id) ? (
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0 flex items-center gap-1">
                                  <Check size={9} /> In Gallery
                                </span>
                              ) : (
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-stone-200/80 text-stone-600 shrink-0">
                                  Template
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 line-clamp-2">{tpl.description}</p>
                          </div>

                          <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between gap-1">
                            <button
                              onClick={() => openEditTemplateStudio(tpl)}
                              className="text-stone-700 hover:text-stone-950 text-xs font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200/70 hover:bg-stone-200 transition cursor-pointer"
                            >
                              <Edit2 size={12} className="text-amber-600" />
                              <span>Edit Design</span>
                            </button>

                            {galleryCards.some((g: any) => g.id === tpl.id) ? (
                              <button
                                onClick={() => handleRemoveFromGallery(tpl.id, tpl.title)}
                                className="text-stone-600 hover:text-stone-900 text-[11px] font-bold flex items-center gap-1 px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 transition cursor-pointer"
                                title="Remove from public showcase gallery"
                              >
                                <span>Remove</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleAddToGallery(tpl)}
                                className="text-amber-950 hover:text-amber-900 text-[11px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-300 hover:bg-amber-400 transition cursor-pointer shadow-2xs"
                                title="Publish to public showcase gallery"
                              >
                                <Plus size={11} />
                                <span>+ Add to Gallery</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleDeleteTemplate(tpl.id)}
                              className="text-rose-600 hover:text-rose-800 text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            >
                              <Trash2 size={12} />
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

        {/* TAB 3: PUBLIC GALLERY CARDS */}
        {activeTab === 'gallery' && (
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-150 pb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                  <Heart size={20} className="text-rose-500 fill-rose-500" />
                  <span>Public E-Card Gallery Manager</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Manage cards displayed on the public showcase gallery. Add new cards, feature templates, or remove entries.
                </p>
              </div>
              <button
                onClick={openNewTemplateStudio}
                className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold shadow-md transition flex items-center gap-2 cursor-pointer shrink-0 active:scale-95"
              >
                <Plus size={16} />
                <span>+ Design & Add Card to Gallery</span>
              </button>
            </div>

            {/* Quick Stats & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-50/80 border border-stone-200/80 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Live Gallery Cards ({galleryCards.length})
                </span>
                <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Synced with Firestore
                </span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={gallerySearch}
                    onChange={(e) => setGallerySearch(e.target.value)}
                    placeholder="Search gallery cards..."
                    className="w-full pl-9 pr-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <select
                  value={galleryFilter}
                  onChange={(e) => setGalleryFilter(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                >
                  <option value="all">All Occasions</option>
                  {OCCASIONS_LIST.map(occ => (
                    <option key={occ.id} value={occ.id}>{occ.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Gallery Cards Grid */}
            {galleryCards.length === 0 ? (
              <div className="p-12 rounded-3xl bg-stone-50 border border-dashed border-stone-300 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 mx-auto flex items-center justify-center">
                  <Heart size={24} />
                </div>
                <h4 className="text-sm font-bold text-stone-800">Public Gallery is Empty</h4>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  There are currently no cards in the public showcase gallery. Click below to design a new card or add existing templates into the gallery.
                </p>
                <button
                  onClick={openNewTemplateStudio}
                  className="mt-2 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} className="text-amber-400" />
                  <span>Add First Gallery Card</span>
                </button>
              </div>
            ) : (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-4 flex items-center justify-between">
                  <span>Currently Live in Public Showcase ({galleryCards.length})</span>
                  <span className="text-[11px] font-normal text-stone-400 lowercase">Visible on public gallery</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {galleryCards
                    .filter(item => {
                      if (galleryFilter !== 'all' && item.occasion !== galleryFilter) return false;
                      if (gallerySearch.trim()) {
                        const q = gallerySearch.toLowerCase();
                        return (item.title || '').toLowerCase().includes(q) || (item.description || '').toLowerCase().includes(q);
                      }
                      return true;
                    })
                    .map((item: any) => {
                      const bgImg = item.design?.backgroundImage;
                      const bgColor = item.design?.backgroundColor || '#ffffff';
                      const elements = item.design?.elements || [];
                      const headline = elements.find((e: any) => e.type === 'text' && e.id === 'tpl_txt_1')?.text || item.title;

                      return (
                        <div
                          key={item.id}
                          className="border border-stone-200/90 rounded-3xl bg-stone-50/60 hover:bg-white transition shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden group"
                        >
                          <div
                            className="h-36 w-full relative p-4 flex flex-col justify-center items-center text-center bg-cover bg-center border-b border-stone-200/60"
                            style={{
                              backgroundColor: bgColor,
                              backgroundImage: bgImg ? `url(${bgImg})` : undefined
                            }}
                          >
                            {bgImg && <div className="absolute inset-0 bg-black/25 rounded-t-3xl" />}
                            <span
                              className={`relative z-10 font-serif font-bold text-base px-3 py-1 rounded-lg ${
                                bgImg ? 'text-white drop-shadow-md' : 'text-stone-900'
                              }`}
                            >
                              {headline}
                            </span>
                            <span className="absolute top-3 right-3 z-10 text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-300 backdrop-blur-xs uppercase tracking-wider flex items-center gap-1">
                              <Check size={10} /> Live
                            </span>
                          </div>

                          <div className="p-4 space-y-3">
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="text-sm font-bold text-stone-900">{item.title}</h4>
                                <span className="text-[10px] text-stone-400 font-mono capitalize">{item.occasion}</span>
                              </div>
                              <p className="text-xs text-stone-500 line-clamp-2">{item.description}</p>
                            </div>

                            <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between gap-1">
                              <button
                                onClick={() => openEditTemplateStudio(item)}
                                className="text-stone-700 hover:text-stone-950 text-xs font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200/70 hover:bg-stone-200 transition cursor-pointer"
                              >
                                <Edit2 size={12} className="text-amber-600" />
                                <span>Edit Canvas</span>
                              </button>

                              <button
                                onClick={() => handleRemoveFromGallery(item.id, item.title)}
                                className="text-rose-600 hover:text-rose-800 text-xs font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                title="Remove from public gallery"
                              >
                                <Trash2 size={12} />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Quick Add Section for Existing Templates not in Gallery */}
            {siteConfig.templates.some((t: any) => !galleryCards.some((g: any) => g.id === t.id)) && (
              <div className="pt-6 border-t border-stone-200 space-y-4">
                <h3 className="text-sm font-serif font-bold text-stone-900 flex items-center gap-2">
                  <Sparkles size={16} className="text-amber-600" />
                  <span>Available Templates Not Yet in Gallery</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Click "+ Add into Gallery" on any template below to publish it into the public showcase gallery with 1 click.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {siteConfig.templates
                    .filter((t: any) => !galleryCards.some((g: any) => g.id === t.id))
                    .map((tpl: any) => (
                      <div
                        key={tpl.id}
                        className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3"
                      >
                        <div className="truncate">
                          <h4 className="text-xs font-bold text-stone-900 truncate">{tpl.title}</h4>
                          <span className="text-[10px] text-stone-400 capitalize">{tpl.occasion}</span>
                        </div>
                        <button
                          onClick={() => handleAddToGallery(tpl)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0 shadow-xs"
                        >
                          <Plus size={12} />
                          <span>+ Add into Gallery</span>
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: BRANDING (LOGO & FAVICON) */}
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

      {/* --- FULLSCREEN MODAL: INTERACTIVE CARD DESIGN CANVAS STUDIO --- */}
      {tplStudioOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-6xl bg-[#fffdfa] border border-stone-200 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5 animate-fadeIn my-4 max-h-[95vh] overflow-y-auto">
            
            {/* STUDIO HEADER */}
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                  <Layout size={20} className="text-amber-600" />
                  <span>{editingTplId ? 'Edit Showcase Card Canvas' : 'Interactive Card Design Studio'}</span>
                </h3>
                <p className="text-xs text-stone-500 font-light">
                  Design e-cards visually on the canvas to publish directly to the public showcase gallery.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowEnvelopePreview(true)}
                  className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye size={14} className="text-amber-700" />
                  <span>Test 3D Envelope Physics</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTplStudioOpen(false)}
                  className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center font-bold text-sm cursor-pointer transition"
                >
                  ✕
                </button>
              </div>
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
              
              {/* TOP METADATA BAR */}
              <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Card Title</label>
                    <input
                      type="text"
                      required
                      value={tplTitle}
                      onChange={(e) => setTplTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-medium focus:ring-2 focus:ring-amber-500"
                      placeholder="e.g. Elegant Floral Birthday"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Occasion</label>
                    <select
                      value={tplOccasion}
                      onChange={(e) => setTplOccasion(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-medium focus:ring-2 focus:ring-amber-500"
                    >
                      {OCCASIONS_LIST.map((occ) => (
                        <option key={occ.id} value={occ.id}>
                          {occ.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Category Tag</label>
                    <input
                      type="text"
                      value={tplTag}
                      onChange={(e) => setTplTag(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-medium focus:ring-2 focus:ring-amber-500"
                      placeholder="e.g. Gallery Showcase, Luxury"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Audio Soundtrack</label>
                    <select
                      value={tplMusic}
                      onChange={(e) => setTplMusic(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 font-medium focus:ring-2 focus:ring-amber-500"
                    >
                      {AUDIO_TRACKS.map((trk) => (
                        <option key={trk.id} value={trk.id}>
                          {trk.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Gallery Description</label>
                  <input
                    type="text"
                    value={tplDesc}
                    onChange={(e) => setTplDesc(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs"
                    placeholder="Short summary displayed on public gallery cards"
                  />
                </div>

                {/* Option to Publish directly to Gallery */}
                <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between flex-wrap gap-2">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={publishToGallery}
                      onChange={(e) => setPublishToGallery(e.target.checked)}
                      className="w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500 cursor-pointer"
                    />
                    <span className="font-bold text-stone-800 text-xs">
                      Publish directly into Public E-Card Gallery (Visible on /gallery page)
                    </span>
                  </label>

                  {publishToGallery ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 flex items-center gap-1">
                      <Sparkles size={11} className="text-amber-600" />
                      Will be published to Gallery
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-500 border border-stone-200">
                      Save to Templates Only
                    </span>
                  )}
                </div>
              </div>

              {/* INTERACTIVE CANVAS TOOLBAR */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-stone-100 rounded-2xl border border-stone-200/80 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAdminAddText}
                    className="px-3 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-900 font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <Type size={14} className="text-amber-600" />
                    <span>+ Add Text</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowStickerModal(true)}
                    className="px-3 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-900 font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <Smile size={14} className="text-amber-600" />
                    <span>+ Add Sticker</span>
                  </button>

                  <label className="px-3 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-900 font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs">
                    <Upload size={14} className="text-amber-600" />
                    <span>Upload BG Photo</span>
                    <input type="file" accept="image/*" onChange={handleAdminBgImageUpload} className="hidden" />
                  </label>

                  {canvasDesign.backgroundImage && (
                    <button
                      type="button"
                      onClick={() => setCanvasDesign(prev => ({ ...prev, backgroundImage: undefined }))}
                      className="px-2.5 py-1.5 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 font-semibold transition cursor-pointer"
                    >
                      Clear BG Image
                    </button>
                  )}
                </div>

                {/* Aspect Ratio Selector */}
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-stone-200">
                  <span className="text-[10px] font-mono font-bold uppercase text-stone-400 px-2">Ratio:</span>
                  {(['portrait', 'landscape', 'square'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setCanvasDesign(prev => ({ ...prev, aspectRatio: r }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                        canvasDesign.aspectRatio === r
                          ? 'bg-amber-400 text-stone-950 shadow-2xs'
                          : 'text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* CANVAS WORKSPACE & COLOR CONTROLS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* CENTER CANVAS WORKSPACE (8 cols) */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="w-full max-w-lg mx-auto shadow-xl rounded-2xl overflow-hidden border border-stone-200/80 bg-white">
                    <CardWorkspace
                      design={canvasDesign}
                      onUpdateDesign={setCanvasDesign}
                      selectedElementId={selectedElementId}
                      onSelectElement={setSelectedElementId}
                    />
                  </div>
                  <p className="text-[11px] text-center text-stone-400 font-sans italic">
                    Click text or stickers to position, rotate, resize, or edit directly on canvas.
                  </p>
                </div>

                {/* RIGHT COLUMN CONTROLS (4 cols) */}
                <div className="lg:col-span-4 space-y-4 text-xs">
                  
                  {/* SELECTED ELEMENT INSPECTOR */}
                  {selectedElementId ? (() => {
                    const selectedElem = canvasDesign.elements?.find(e => e.id === selectedElementId);
                    if (!selectedElem) return null;

                    return (
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3 shadow-2xs animate-fadeIn">
                        <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                          <span className="font-bold uppercase tracking-wider text-[11px] text-stone-800 flex items-center gap-1.5">
                            <Sliders size={13} className="text-amber-600" />
                            <span>Selected Element</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setCanvasDesign(prev => ({
                                ...prev,
                                elements: prev.elements.filter(e => e.id !== selectedElementId)
                              }));
                              setSelectedElementId(null);
                            }}
                            className="text-rose-600 hover:text-rose-800 font-bold p-1 transition cursor-pointer flex items-center gap-1"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </div>

                        {selectedElem.type === 'text' && (
                          <div className="space-y-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-stone-700 mb-1">Text Content</label>
                              <input
                                type="text"
                                value={selectedElem.text || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCanvasDesign(prev => ({
                                    ...prev,
                                    elements: prev.elements.map(el => el.id === selectedElementId ? { ...el, text: val } : el)
                                  }));
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold text-stone-900"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">Font Family</label>
                                <select
                                  value={selectedElem.fontFamily || 'font-serif'}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCanvasDesign(prev => ({
                                      ...prev,
                                      elements: prev.elements.map(el => el.id === selectedElementId ? { ...el, fontFamily: val } : el)
                                    }));
                                  }}
                                  className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white"
                                >
                                  {FONTS_LIST.map(f => (
                                    <option key={f.id} value={f.id}>{f.label}</option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">Text Color</label>
                                <input
                                  type="color"
                                  value={selectedElem.color || '#1c1917'}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCanvasDesign(prev => ({
                                      ...prev,
                                      elements: prev.elements.map(el => el.id === selectedElementId ? { ...el, color: val } : el)
                                    }));
                                  }}
                                  className="w-full h-8 rounded-lg border border-stone-300 cursor-pointer p-0.5"
                                />
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-[11px] font-semibold text-stone-700">Font Size ({selectedElem.fontSize || 24}px):</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCanvasDesign(prev => ({
                                      ...prev,
                                      elements: prev.elements.map(el => el.id === selectedElementId ? { ...el, fontSize: Math.max(12, (el.fontSize || 24) - 2) } : el)
                                    }));
                                  }}
                                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded font-bold"
                                >
                                  -
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCanvasDesign(prev => ({
                                      ...prev,
                                      elements: prev.elements.map(el => el.id === selectedElementId ? { ...el, fontSize: Math.min(64, (el.fontSize || 24) + 2) } : el)
                                    }));
                                  }}
                                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded font-bold"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {(selectedElem.type === 'sticker' || selectedElem.type === 'image') && (
                          <div className="space-y-3">
                            <p className="text-[11px] text-stone-500 italic">
                              Drag on canvas to position. Rotate handle to tilt graphic.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })() : (
                    <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 text-stone-500 text-center">
                      <p className="text-xs italic">Select any text or sticker on the canvas to inspect & edit properties.</p>
                    </div>
                  )}

                  {/* BACKGROUND THEME STUDIO */}
                  <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3 shadow-2xs">
                    <h4 className="font-bold uppercase tracking-wider text-[11px] text-stone-800 flex items-center gap-1.5">
                      <Palette size={14} className="text-amber-600" />
                      <span>Theme, Background & Color Studio</span>
                    </h4>

                    <ColorAndStyleStudio
                      design={canvasDesign}
                      onChangeDesign={(updated) => {
                        setCanvasDesign(prev => ({ ...prev, ...updated }));
                      }}
                    />
                  </div>

                </div>

              </div>

              {/* BOTTOM ACTIONS */}
              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setTplStudioOpen(false)}
                  className="px-5 py-3 rounded-2xl border border-stone-300 text-stone-700 hover:bg-stone-100 font-bold text-xs cursor-pointer transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-stone-950 hover:bg-stone-900 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 size={16} className="text-amber-400" />
                  <span>{editingTplId ? 'Save Card Changes to Gallery' : 'Publish Card to Gallery & Showcase'}</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* STICKER PICKER MODAL */}
      {showStickerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white border border-stone-200 rounded-3xl p-6 shadow-2xl space-y-4 animate-fadeIn max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <Smile size={18} className="text-amber-600" />
                <span>Add Graphic Sticker or Photo</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowStickerModal(false)}
                className="text-stone-400 hover:text-stone-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Custom File Upload */}
            <label className="w-full py-3 px-4 rounded-2xl border border-dashed border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs">
              <Upload size={16} className="text-amber-600" />
              <span>Upload Custom Image Sticker</span>
              <input type="file" accept="image/*" onChange={handleAdminStickerFileUpload} className="hidden" />
            </label>

            <div className="border-t border-stone-200 pt-3 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 font-mono">Preset Emojis & Graphic Icons</p>
              <div className="grid grid-cols-6 gap-2">
                {STICKERS_GALLERY.map((stk) => (
                  <button
                    key={stk.id}
                    type="button"
                    onClick={() => handleAdminAddSticker(stk.emoji)}
                    className="p-3 rounded-2xl bg-stone-50 hover:bg-stone-100 text-2xl flex items-center justify-center transition border border-stone-200/60 cursor-pointer"
                  >
                    {stk.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3D ENVELOPE PHYSICS SIMULATION MODAL */}
      {showEnvelopePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl bg-[#fffdfa] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6 relative max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b border-stone-200/60 pb-4">
              <div>
                <h3 className="text-base font-bold font-serif text-stone-950">3D Envelope Physics Simulation</h3>
                <p className="text-xs text-stone-500 font-light">Test how recipients will experience opening this card</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEnvelopePreview(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center text-sm font-bold transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-2">
              <CardOpeningSimulation design={canvasDesign} />
            </div>

            <div className="pt-4 border-t border-stone-200/60 flex justify-end">
              <button
                type="button"
                onClick={() => setShowEnvelopePreview(false)}
                className="rounded-xl border border-stone-200 bg-stone-100 hover:bg-stone-200 px-5 py-2 text-xs font-bold text-stone-800 transition cursor-pointer"
              >
                Return to Editor Canvas
              </button>
            </div>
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
                <Smile size={18} className="text-amber-600" />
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
