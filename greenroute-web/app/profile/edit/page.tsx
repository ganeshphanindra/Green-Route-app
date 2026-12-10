'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCamera,
  FiCheck,
  FiArrowLeft,
  FiTruck,
} from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import {
  getUserProfile,
  updateUserProfileData,
  UserProfileData,
} from '@/firebase/firestore';
import { Navbar } from '@/components/navigation/Navbar';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';

import { useMounted } from '@/hooks/useMounted';

const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
const VEHICLES = ['Car', 'Bike', 'Bus', 'Cycle', 'Walk'];

export default function EditProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [gender, setGender] = useState('Prefer not to say');
  const [bio, setBio] = useState('');
  const [preferredVehicle, setPreferredVehicle] = useState('Car');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [saving, setSaving] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    message: string | null;
    type: SnackbarType;
  }>({ message: null, type: 'info' });

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Load existing profile from Firestore
  useEffect(() => {
    if (!user) return;

    getUserProfile(user.uid).then((data) => {
      if (data) {
        setFullName(data.name || user.displayName || '');
        setPhone(data.phone || user.phoneNumber || '');
        setCity(data.city || '');
        setGender(data.gender || 'Prefer not to say');
        setBio(data.bio || '');
        setPreferredVehicle(data.preferredVehicle || data.theme || 'Car');
        setProfilePhoto(data.profileImage || data.photoUrl || user.photoURL || '');
      } else {
        setFullName(user.displayName || '');
        setProfilePhoto(user.photoURL || '');
      }
    });
  }, [user]);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setProfilePhoto(url);
      setSnackbar({
        message: 'Profile picture selected. Click Save Changes to upload to Cloudinary.',
        type: 'info',
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!fullName.trim()) {
      setSnackbar({ message: 'Please enter your Full Name', type: 'error' });
      return;
    }

    setSaving(true);

    let finalPhotoUrl = profilePhoto;

    try {
      if (selectedFile) {
        setSnackbar({ message: 'Uploading image to Cloudinary...', type: 'info' });
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('upload_preset', 'greenroute_profile');

        const uploadRes = await fetch('https://api.cloudinary.com/v1_1/qgn1qpco/image/upload', {
          method: 'POST',
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          if (uploadData.secure_url) {
            finalPhotoUrl = uploadData.secure_url;
            console.log('[GREENROUTE CLOUDINARY SUCCESS]', finalPhotoUrl);
          }
        } else {
          console.warn('[GREENROUTE CLOUDINARY WARN] Upload returned non-200 status:', uploadRes.status);
        }
      }

      const updatePayload: Partial<UserProfileData> = {
        name: fullName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        gender,
        bio: bio.trim(),
        preferredVehicle,
        theme: preferredVehicle,
        profileImage: finalPhotoUrl,
        photoUrl: finalPhotoUrl,
      };

      await updateUserProfileData(user.uid, updatePayload);

      setSnackbar({
        message: 'Profile Updated Successfully! Synced with Cloudinary & Android app 🟢',
        type: 'success',
      });

      setTimeout(() => {
        router.push('/profile');
      }, 600);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update profile';
      setSnackbar({ message: msg, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-emerald-200">
            Loading Profile Editor...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-28 relative overflow-x-hidden">
      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <main className="max-w-md sm:max-w-2xl mx-auto px-4 sm:px-6 flex flex-col gap-4 pt-5">
        {/* Top Header matching toolbarEditProfile in activity_edit_profile.xml */}
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/profile')}
              className="p-2 rounded-full bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 transition-colors"
              aria-label="Back to Profile"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-800 dark:text-white" />
            </button>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              Edit Profile
            </h1>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            GreenRoute Sync 🟢
          </span>
        </div>

        {/* Edit Form Card matching activity_edit_profile.xml */}
        <motion.form
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSave}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-6 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-4"
        >
          {/* Profile Picture Change Section */}
          <div className="flex flex-col items-center gap-2 mb-2">
            <div className="relative w-28 h-28">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#2E7D32] bg-white dark:bg-zinc-800 shadow-lg relative flex items-center justify-center">
                {profilePhoto ? (
                  <Image
                    src={profilePhoto}
                    alt={fullName || 'Profile Photo'}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <span className="text-4xl font-extrabold text-[#2E7D32]">
                    {(fullName || 'G').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <label
                htmlFor="editPhotoInput"
                className="absolute bottom-0 right-0 p-2.5 rounded-full bg-[#2E7D32] text-white shadow-md cursor-pointer hover:bg-[#1B5E20] transition-transform active:scale-95"
                title="Change Photo"
              >
                <FiCamera className="w-4 h-4" />
                <input
                  id="editPhotoInput"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </label>
            </div>
            <span className="text-xs font-extrabold text-[#2E7D32] dark:text-emerald-400">
              Change Photo
            </span>
          </div>

          {/* Full Name Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
              Full Name
            </label>
            <div className="relative">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter Full Name"
                className="w-full h-12 pl-11 pr-4 bg-slate-50 dark:bg-zinc-800 border-2 border-emerald-100 dark:border-zinc-700 focus:border-[#2E7D32] rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none"
              />
            </div>
          </div>

          {/* Email Address Input (Disabled/Read-Only matching Android) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-gray-500 dark:text-gray-400">
              Email Address (Read Only)
            </label>
            <div className="relative opacity-70">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="email"
                disabled
                value={user.email || ''}
                className="w-full h-12 pl-11 pr-4 bg-gray-100 dark:bg-zinc-800/50 border border-gray-300 dark:border-zinc-700 rounded-2xl text-sm font-semibold text-gray-700 dark:text-gray-300 outline-none cursor-not-allowed"
              />
            </div>
          </div>

          {/* Phone Number Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
              Phone Number
            </label>
            <div className="relative">
              <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full h-12 pl-11 pr-4 bg-slate-50 dark:bg-zinc-800 border-2 border-emerald-100 dark:border-zinc-700 focus:border-[#2E7D32] rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none"
              />
            </div>
          </div>

          {/* City Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
              City
            </label>
            <div className="relative">
              <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter City"
                className="w-full h-12 pl-11 pr-4 bg-slate-50 dark:bg-zinc-800 border-2 border-emerald-100 dark:border-zinc-700 focus:border-[#2E7D32] rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none"
              />
            </div>
          </div>

          {/* Gender Selector Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-800 border-2 border-emerald-100 dark:border-zinc-700 focus:border-[#2E7D32] rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none cursor-pointer"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Preferred Vehicle Selector Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 flex items-center gap-1">
              <FiTruck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Preferred Vehicle</span>
            </label>
            <select
              value={preferredVehicle}
              onChange={(e) => setPreferredVehicle(e.target.value)}
              className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-800 border-2 border-emerald-100 dark:border-zinc-700 focus:border-[#2E7D32] rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none cursor-pointer"
            >
              {VEHICLES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          {/* Bio Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Enter short bio..."
              className="w-full p-3 bg-slate-50 dark:bg-zinc-800 border-2 border-emerald-100 dark:border-zinc-700 focus:border-[#2E7D32] rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none resize-none"
            />
          </div>

          {/* Action Buttons: Save Changes & Cancel matching activity_edit_profile.xml */}
          <div className="flex items-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => router.push('/profile')}
              className="flex-1 h-13 rounded-2xl border-2 border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 font-extrabold text-sm hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 h-13 rounded-2xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70"
            >
              {saving ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </div>
              ) : (
                <>
                  <FiCheck className="w-5 h-5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </motion.form>
      </main>

      <Navbar />
    </div>
  );
}
