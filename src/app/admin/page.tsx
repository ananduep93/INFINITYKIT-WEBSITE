'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  ShieldAlert, 
  LogOut, 
  PlusCircle, 
  Trash2, 
  FileText, 
  Image as ImageIcon, 
  TrendingUp, 
  Layers, 
  ExternalLink,
  CheckCircle,
  Settings,
  Star
} from 'lucide-react';

interface UpdateItem {
  id: string;
  message: string;
  timestamp: any;
}

interface AffiliateItem {
  id: string;
  title: string;
  affiliateLink: string;
  mediaLink: string;
}

interface PromptItem {
  id: string;
  category: string;
  imageUrl: string;
  prompt: string;
}

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  message: string;
  timestamp: any;
}

export default function AdminPage() {
  const [user, setUser] = useState<any | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'updates' | 'affiliates' | 'prompts' | 'reviews'>('updates');

  // Credentials input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Input states
  const [updateMsg, setUpdateMsg] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const [affiliateLink, setAffiliateLink] = useState('');
  const [mediaLink, setMediaLink] = useState('');
  const [promptCategory, setPromptCategory] = useState('men');
  const [promptText, setPromptText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  // Status lists
  const [updates, setUpdates] = useState<UpdateItem[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateItem[]>([]);
  const [prompts, setPromptItem] = useState<PromptItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  // Action loading states
  const [actionLoading, setActionLoading] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Check auth persistence and handle redirect results
  useEffect(() => {
    let active = true;

    async function checkAuth() {
      setAuthLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const currentUser = session.user;
          if (currentUser.email === 'admin@infinitykit.com' || currentUser.email === 'ananduep93@gmail.com') {
            if (active) {
              setUser(currentUser as any);
              setIsAdmin(true);
              fetchAdminData();
            }
          } else {
            if (active) {
              setUser(null);
              setIsAdmin(false);
            }
          }
        } else {
          if (active) {
            setUser(null);
            setIsAdmin(false);
          }
        }
      } catch (e) {
        console.error("Auth check failed:", e);
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        const currentUser = session.user;
        if (currentUser.email === 'admin@infinitykit.com' || currentUser.email === 'ananduep93@gmail.com') {
          setUser(currentUser as any);
          setIsAdmin(true);
          fetchAdminData();
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch collections
  const fetchAdminData = async () => {
    try {
      // 1. Fetch updates
      const { data: updatesData, error: updatesError } = await supabase
        .from('system_updates')
        .select('id, message, created_at')
        .order('created_at', { ascending: false })
        .limit(15);
      if (!updatesError && updatesData) {
        setUpdates(updatesData.map(d => ({ id: String(d.id), message: d.message, timestamp: new Date(d.created_at) })));
      }

      // 2. Fetch affiliate ads
      const { data: affiliatesData, error: affiliatesError } = await supabase
        .from('affiliate_ads')
        .select('id, title, affiliate_link, media_link')
        .limit(15);
      if (!affiliatesError && affiliatesData) {
        setAffiliates(affiliatesData.map(d => ({ 
          id: String(d.id), 
          title: d.title, 
          affiliateLink: d.affiliate_link, 
          mediaLink: d.media_link 
        })));
      }

       // 3. Fetch AI Prompts
      const { data: promptsData, error: promptsError } = await supabase
        .from('ai_prompts')
        .select('id, category, image_url, prompt')
        .limit(15);
      if (!promptsError && promptsData) {
        setPromptItem(promptsData.map(d => ({
          id: String(d.id),
          category: d.category as 'men' | 'women',
          imageUrl: d.image_url,
          prompt: d.prompt
        })));
      }

      // 4. Fetch Reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select('id, name, rating, message, created_at')
        .order('created_at', { ascending: false })
        .limit(50);
      if (!reviewsError && reviewsData) {
        setReviews(reviewsData.map(d => ({
          id: String(d.id),
          name: d.name,
          rating: d.rating,
          message: d.message,
          timestamp: new Date(d.created_at)
        })));
      }
    } catch (err) {
      console.error("Admin data fetch exception: ", err);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/admin` : undefined
        }
      });
      if (error) throw error;
    } catch (e: any) {
      console.error("Google Authentication failed:", e);
      alert(`Sign in failed: ${e.message || e}`);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setLoginLoading(true);
    setLoginError(null);

    let targetEmail = email.trim();
    let targetPassword = password;

    const isStaticAdmin = targetEmail.toLowerCase() === 'infinitykit' && targetPassword === 'infinitykit';
    if (isStaticAdmin) {
      targetEmail = 'admin@infinitykit.com';
      targetPassword = 'infinitykit';
    }

    try {
      let { data, error } = await supabase.auth.signInWithPassword({
        email: targetEmail,
        password: targetPassword
      });

      if (error) {
        if (isStaticAdmin && (error.message.includes('Invalid login credentials') || error.message.includes('User not found'))) {
          const signUpRes = await supabase.auth.signUp({
            email: targetEmail,
            password: targetPassword,
            options: {
              data: {
                display_name: 'Admin'
              }
            }
          });
          if (signUpRes.error) throw signUpRes.error;
          data = signUpRes.data;
        } else {
          throw error;
        }
      }

      if (data?.user) {
        const currentUser = data.user;
        if (currentUser.email === 'admin@infinitykit.com' || currentUser.email === 'ananduep93@gmail.com') {
          setUser(currentUser as any);
          setIsAdmin(true);
          triggerToast("Sign In Successful! Welcome back, Admin.");
          fetchAdminData();
        } else {
          await supabase.auth.signOut();
          setLoginError("Access Denied: You do not possess administrator rights.");
        }
      }
    } catch (err: any) {
      console.error("Credentials sign in failed:", err);
      setLoginError(err.message || "Authentication credentials rejected.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  };

  // Helper function to compress image to Base64
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event: any) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 600;
          const MAX_HEIGHT = 600;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
            resolve(compressedBase64);
          } else {
            reject(new Error("Canvas context error"));
          }
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // CRUD handlers
  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateMsg.trim()) return;

    setActionLoading(true);
    try {
      const { error } = await supabase
        .from('system_updates')
        .insert({
          message: updateMsg.trim(),
          created_at: new Date().toISOString()
        });
      if (error) throw error;

      setUpdateMsg('');
      triggerToast("Update posted successfully! ✨");
      fetchAdminData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to add update. Check credentials.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productTitle || !affiliateLink || !mediaLink) return;

    setActionLoading(true);
    try {
      const { error } = await supabase
        .from('affiliate_ads')
        .insert({
          title: productTitle.trim(),
          affiliate_link: affiliateLink.trim(),
          media_link: mediaLink.trim(),
          created_at: new Date().toISOString()
        });
      if (error) throw error;

      setProductTitle('');
      setAffiliateLink('');
      setMediaLink('');
      triggerToast("Product advertisement added! 🎁");
      fetchAdminData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Error adding product. Check credentials.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUploadPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText || !selectedImage) {
      alert("Both base64 image and prompt string are required.");
      return;
    }

    setActionLoading(true);
    try {
      const base64Image = await compressImage(selectedImage);
      const { error } = await supabase
        .from('ai_prompts')
        .insert({
          category: promptCategory,
          image_url: base64Image,
          prompt: promptText.trim(),
          created_at: new Date().toISOString()
        });
      if (error) throw error;

      setPromptText('');
      setSelectedImage(null);
      triggerToast("AI Prompt card uploaded! 🎨");
      fetchAdminData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Error uploading AI prompt");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteItem = async (col: string, id: string) => {
    if (!confirm("Are you absolutely sure you want to delete this item?")) return;
    try {
      let table = '';
      if (col === 'updates') table = 'system_updates';
      else if (col === 'affiliateAds') table = 'affiliate_ads';
      else if (col === 'aiPrompts') table = 'ai_prompts';
      else if (col === 'reviews') table = 'reviews';

      if (table) {
        const parsedId = Number(id);
        if (!isNaN(parsedId)) {
          const { error } = await supabase
            .from(table)
            .delete()
            .eq('id', parsedId);
          if (error) throw error;
        }
      }

      triggerToast("Deleted item from database.");
      fetchAdminData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to delete item.");
    }
  };

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  if (authLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '80vh', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid var(--glass-border)',
          borderTopColor: 'var(--primary-color)',
          borderRadius: '50%',
          animation: 'admin-spin 0.75s linear infinite'
        }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading Admin Workspace Session...</p>
        <style jsx>{`@keyframes admin-spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Not Logged in or Not Admin
  if (!isAdmin) {
    return (
      <div style={{ maxWidth: '450px', margin: '100px auto 60px', padding: '0 20px' }}>
        <div className="glass-panel" style={{
          padding: '40px 30px',
          background: 'var(--glass-bg)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--card-radius)',
          textAlign: 'center',
          boxShadow: '0 20px 50px rgba(0,0,0,0.25)'
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            background: 'rgba(0, 161, 155, 0.08)',
            color: 'var(--primary-color)',
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px'
          }}>
            <ShieldAlert size={28} />
          </div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.7rem', fontWeight: 800, margin: '0 0 10px', color: 'var(--text-color)' }}>
            Admin Credentials Required
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '25px' }}>
            This system zone is highly protected. To perform database operations, please verify your credentials.
          </p>

          {/* Email / Password credentials form fallback */}
          <form onSubmit={handleEmailLogin} style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Admin Username</label>
              <input
                type="text"
                placeholder=""
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '30px',
                  border: '1px solid var(--glass-border)',
                  background: 'rgba(0,0,0,0.15)',
                  color: 'var(--text-color)',
                  outline: 'none',
                  fontSize: '0.9rem',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Password</label>
              <input
                type="password"
                placeholder=""
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '30px',
                  border: '1px solid var(--glass-border)',
                  background: 'rgba(0,0,0,0.15)',
                  color: 'var(--text-color)',
                  outline: 'none',
                  fontSize: '0.9rem',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s'
                }}
              />
            </div>

            {loginError && (
              <div style={{
                backgroundColor: 'rgba(234, 67, 53, 0.08)',
                border: '1px solid rgba(234, 67, 53, 0.15)',
                color: '#EA4335',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.8rem',
                fontWeight: 600,
                lineHeight: 1.4
              }}>
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #00A19B 0%, #00d2c7 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '30px',
                padding: '12px 24px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(0, 161, 155, 0.15)',
                transition: 'all 0.2s',
                marginTop: '10px'
              }}
            >
              {loginLoading ? 'Authenticating...' : 'Access Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '40px auto 80px', padding: '0 24px' }}>
      
      {/* Toast Alert */}
      {successToast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1000,
          background: 'rgba(0,161,155,0.95)',
          color: 'white',
          padding: '14px 24px',
          borderRadius: '12px',
          boxShadow: '0 8px 30px rgba(0,161,155,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 600,
          fontSize: '0.9rem',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)',
          animation: 'admin-slide-in 0.3s ease'
        }}>
          <CheckCircle size={18} />
          <span>{successToast}</span>
          <style jsx>{`
            @keyframes admin-slide-in {
              from { transform: translateX(30px); opacity: 0; }
              to { transform: translateX(0); opacity: 1; }
            }
          `}</style>
        </div>
      )}

      {/* Admin Header */}
      <header className="glass-panel" style={{
        margin: '0 0 30px 0',
        padding: '24px 30px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ fontSize: '2.2rem', background: 'rgba(0,161,155,0.08)', width: '56px', height: '56px', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            👑
          </span>
          <div>
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.8rem', fontWeight: 800, margin: 0, color: 'var(--text-color)' }}>
              InfinityKit Command Center
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '3px', margin: '3px 0 0 0' }}>
              Logged in as: <strong style={{ color: 'var(--text-color)' }}>{user?.email}</strong>
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <a
            href="/admin/tool-tester"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(0, 161, 155, 0.08)',
              border: '1px solid rgba(0, 161, 155, 0.2)',
              color: 'var(--primary-color)',
              padding: '10px 20px',
              borderRadius: '30px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              textDecoration: 'none',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 161, 155, 0.15)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 161, 155, 0.08)'}
          >
            <Settings size={14} /> Open Tool Tester
          </a>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(234, 67, 53, 0.08)',
              border: '1px solid rgba(234, 67, 53, 0.2)',
              color: '#EA4335',
              padding: '10px 20px',
              borderRadius: '30px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(234, 67, 53, 0.15)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(234, 67, 53, 0.08)'}
          >
            <LogOut size={14} /> Exit Admin Session
          </button>
        </div>
      </header>

      {/* Tabs Menu */}
      <nav style={{ display: 'flex', gap: '10px', marginBottom: '30px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('updates')}
          style={{
            background: activeTab === 'updates' ? 'rgba(0,161,155,0.08)' : 'none',
            border: 'none',
            color: activeTab === 'updates' ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: 700,
            padding: '10px 20px',
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <FileText size={16} /> Changelog Updates
        </button>
        <button
          onClick={() => setActiveTab('affiliates')}
          style={{
            background: activeTab === 'affiliates' ? 'rgba(0,161,155,0.08)' : 'none',
            border: 'none',
            color: activeTab === 'affiliates' ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: 700,
            padding: '10px 20px',
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <TrendingUp size={16} /> Affiliate Ads
        </button>
        <button
          onClick={() => setActiveTab('prompts')}
          style={{
            background: activeTab === 'prompts' ? 'rgba(0,161,155,0.08)' : 'none',
            border: 'none',
            color: activeTab === 'prompts' ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: 700,
            padding: '10px 20px',
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <Layers size={16} /> AI Prompt Cards
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          style={{
            background: activeTab === 'reviews' ? 'rgba(0,161,155,0.08)' : 'none',
            border: 'none',
            color: activeTab === 'reviews' ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: 700,
            padding: '10px 20px',
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          <Star size={16} /> Customer Reviews
        </button>
      </nav>

      {/* Grid workspace */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px', alignItems: 'flex-start' }}>
        
        {/* LEFT COLUMN: Input Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {activeTab === 'updates' && (
            <form onSubmit={handlePostUpdate} className="glass-panel" style={{ margin: 0, padding: '30px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
                <PlusCircle size={18} color="var(--primary-color)" /> Post Changelog Update
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Update Log Message</label>
                <textarea
                  className="form-textarea"
                  value={updateMsg}
                  onChange={(e) => setUpdateMsg(e.target.value)}
                  placeholder="e.g. Added high-performance Password Strength Analyzer tool to Utilities section. Syncing fully client-side..."
                  rows={5}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={actionLoading}
                className="btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                {actionLoading ? 'Uploading...' : 'Post Update ✨'}
              </button>
            </form>
          )}

          {activeTab === 'affiliates' && (
            <form onSubmit={handleAddAffiliate} className="glass-panel" style={{ margin: 0, padding: '30px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
                <PlusCircle size={18} color="var(--primary-color)" /> Add Affiliate Product Ad
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Product Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    placeholder="e.g. Best Dual-Mode Screen Monitor Stand"
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Affiliate Buy Link</label>
                  <input
                    type="url"
                    className="form-input"
                    value={affiliateLink}
                    onChange={(e) => setAffiliateLink(e.target.value)}
                    placeholder="https://amazon.com/dp/..."
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Media Image URL</label>
                  <input
                    type="url"
                    className="form-input"
                    value={mediaLink}
                    onChange={(e) => setMediaLink(e.target.value)}
                    placeholder="https://images-na.ssl-images-amazon.com/..."
                    required
                  />
                </div>

              </div>
              <button
                type="submit"
                disabled={actionLoading}
                className="btn"
                style={{ width: '100%', marginTop: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                {actionLoading ? 'Saving...' : 'Add Product 🎁'}
              </button>
            </form>
          )}

          {activeTab === 'prompts' && (
            <form onSubmit={handleUploadPrompt} className="glass-panel" style={{ margin: 0, padding: '30px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
                <PlusCircle size={18} color="var(--primary-color)" /> Add AI Prompt Card
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Model Category</label>
                  <select
                    className="form-select"
                    value={promptCategory}
                    onChange={(e) => setPromptCategory(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid var(--glass-border)',
                      background: 'var(--glass-bg)',
                      color: 'var(--text-color)',
                      outline: 'none'
                    }}
                  >
                    <option value="men" style={{ background: 'var(--bg-color)', color: 'var(--text-color)' }}>Men Prompts</option>
                    <option value="women" style={{ background: 'var(--bg-color)', color: 'var(--text-color)' }}>Women Prompts</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Prompt Specifications</label>
                  <textarea
                    className="form-textarea"
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="e.g. Ultra high quality studio shot of a professional developer coding in absolute focus, futuristic vibe..."
                    rows={4}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <ImageIcon size={14} /> Upload Mock Image File
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setSelectedImage(e.target.files[0]);
                      }
                    }}
                    style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}
                    required
                  />
                </div>

              </div>
              <button
                type="submit"
                disabled={actionLoading}
                className="btn"
                style={{ width: '100%', marginTop: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                {actionLoading ? 'Compressing & Saving...' : 'Upload Prompt 🎨'}
              </button>
            </form>
          )}

          {activeTab === 'reviews' && (
            <div className="glass-panel" style={{ margin: 0, padding: '30px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
                <Star size={18} color="var(--primary-color)" fill="var(--primary-color)" /> Reviews Analytics
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ textAlign: 'center', padding: '20px 0', borderBottom: '1px solid var(--glass-border)' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--primary-color)', fontFamily: "'Outfit', sans-serif" }}>
                    {reviews.length > 0 ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1) : '0.0'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '3px', margin: '8px 0', color: 'var(--warning-color)' }}>
                    {Array.from({ length: 5 }).map((_, i) => {
                      const avg = reviews.length > 0 ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length : 0;
                      return <Star key={i} size={16} fill={i < Math.round(avg) ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} />;
                    })}
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Based on {reviews.length} customer {reviews.length === 1 ? 'review' : 'reviews'}
                  </span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = reviews.filter(r => r.rating === stars).length;
                    const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                    return (
                      <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem' }}>
                        <span style={{ width: '45px', fontWeight: 700, color: 'var(--text-secondary)' }}>{stars} Star</span>
                        <div style={{ flex: 1, height: '8px', background: 'var(--glass-border)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary-gradient)', borderRadius: '4px' }}></div>
                        </div>
                        <span style={{ width: '30px', textAlign: 'right', fontWeight: 700, color: 'var(--text-color)' }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Database Listing */}
        <div className="glass-panel" style={{ margin: 0, padding: '30px', maxHeight: '600px', overflowY: 'auto' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 0 }}>
            <span>Database Items ({
              activeTab === 'updates' ? updates.length :
              activeTab === 'affiliates' ? affiliates.length :
              activeTab === 'prompts' ? prompts.length : reviews.length
            })</span>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            {activeTab === 'updates' && (
              updates.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '30px 0' }}>No updates logged.</p>
              ) : (
                updates.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', padding: '15px', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ flex: 1, fontSize: '0.85rem', lineHeight: 1.5 }}>
                      <p style={{ color: 'var(--text-color)', margin: 0, whiteSpace: 'pre-wrap' }}>{item.message}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteItem('updates', item.id)}
                      style={{ background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer', padding: '4px', alignSelf: 'flex-start' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )
            )}

            {activeTab === 'affiliates' && (
              affiliates.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '30px 0' }}>No affiliate products listed.</p>
              ) : (
                affiliates.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', padding: '15px', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ flex: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <img src={item.mediaLink} alt="Ad Thumbnail" style={{ width: '45px', height: '45px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--glass-border)', flexShrink: 0 }} />
                      <div style={{ overflow: 'hidden' }}>
                        <h4 style={{ fontSize: '0.85rem', margin: 0, fontWeight: 700, color: 'var(--text-color)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</h4>
                        <a href={item.affiliateLink} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.75rem', color: 'var(--primary-color)', display: 'inline-flex', alignItems: 'center', gap: '3px', marginTop: '3px', textDecoration: 'none' }}>
                          Product Page <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteItem('affiliateAds', item.id)}
                      style={{ background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer', padding: '4px' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )
            )}

            {activeTab === 'prompts' && (
              prompts.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '30px 0' }}>No AI Prompts uploaded.</p>
              ) : (
                prompts.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', padding: '15px', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ flex: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <img src={item.imageUrl} alt="AI Prompt Mock" style={{ width: '45px', height: '45px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--glass-border)', flexShrink: 0 }} />
                      <div style={{ overflow: 'hidden' }}>
                        <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--primary-color)', fontWeight: 700 }}>{item.category} model</span>
                        <p style={{ fontSize: '0.8rem', margin: '2px 0 0 0', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.prompt}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteItem('aiPrompts', item.id)}
                      style={{ background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer', padding: '4px' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )
            )}

            {activeTab === 'reviews' && (
              reviews.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '30px 0' }}>No customer reviews recorded.</p>
              ) : (
                reviews.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', padding: '15px', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-color)' }}>{item.name}</span>
                        <div style={{ display: 'flex', color: 'var(--warning-color)', gap: '1px' }}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={10} fill={i < item.rating ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} />
                          ))}
                        </div>
                      </div>
                      <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{item.message}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteItem('reviews', item.id)}
                      style={{ background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer', padding: '4px', alignSelf: 'flex-start' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
