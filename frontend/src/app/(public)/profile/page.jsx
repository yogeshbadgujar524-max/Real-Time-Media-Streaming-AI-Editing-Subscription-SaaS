
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FiUser,
  FiCamera,
  FiEdit2,
  FiSave,
  FiX,
  FiLock,
  FiHeart,
  FiBell,
  FiMusic,
  FiLoader,
  FiCalendar,
  FiMail,
  FiAtSign,
  FiShield,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAward,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

import api from "@/lib/axios";

import { useAuth } from "@/context/AuthContext";
import profileApi from "@/services/profileApi";
import { CornerLeftUpIcon } from "lucide-react";
import { FcVip } from "react-icons/fc";
import { MdWorkspacePremium } from "react-icons/md";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function getAvatarUrl(avatar) {
  if (!avatar) return "";

  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("data:")
  ) {
    return avatar;
  }

  return `${API_BASE}/api/media/${avatar}`;
}

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const initialPassword = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();

  const fileInputRef = useRef(null);
  const previewRef = useRef(null);

  const [profile, setProfile] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
    avatar: "",
    role: "",
    createdAt: "",
  });

  const [form, setForm] = useState({
    name: "",
    username: "",
    bio: "",
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [password, setPassword] = useState(initialPassword);
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const [subscription, setSubscription] = useState(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [subscriptionError, setSubscriptionError] = useState("");

  // Keep profile information synchronized with authentication context.
  useEffect(() => {
    if (!user) return;

    const nextProfile = {
      name: user.name || "",
      username: user.username || "",
      email: user.email || "",
      bio: user.bio || "",
      avatar: user.avatar || "",
      role: user.role || "user",
      createdAt: user.createdAt || "",
    };

    setProfile(nextProfile);

    setForm({
      name: nextProfile.name,
      username: nextProfile.username,
      bio: nextProfile.bio,
    });
  }, [user]);

  // Clean up temporary image preview URLs.
  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);


  // Load current subscription
  useEffect(() => {
    let active = true;

    const loadSubscription = async () => {
      if (authLoading) return;

      if (!user) {
        setSubscription(null);
        setSubscriptionLoading(false);
        return;
      }

      try {
        setSubscriptionLoading(true);
        setSubscriptionError("");

        const response = await api.get("/subscriptions/me");

        // ApiResponse.data contains the actual subscription.
        const currentSubscription = response?.data?.data ?? null;

        if (active) {
          setSubscription(currentSubscription);
        }
      } catch (error) {
        console.error(
          "Subscription loading error:",
          error.response?.data || error
        );

        if (active) {
          setSubscription(null);
          setSubscriptionError(
            error?.response?.data?.message ||
            "Unable to load subscription details."
          );
        }
      } finally {
        if (active) {
          setSubscriptionLoading(false);
        }
      }
    };

    loadSubscription();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updatePassword = (field, value) => {
    setPassword((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const cancelEditing = () => {
    setForm({
      name: profile.name,
      username: profile.username,
      bio: profile.bio,
    });

    setEditing(false);
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters");
      return;
    }

    if (form.username.trim().length < 3) {
      toast.error("Username must contain at least 3 characters");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(form.username.trim())) {
      toast.error(
        "Username can only contain letters, numbers and underscores"
      );
      return;
    }

    if (form.bio.length > 300) {
      toast.error("Bio cannot exceed 300 characters");
      return;
    }

    const payload = {
      name: form.name.trim(),
      username: form.username.trim(),
      bio: form.bio.trim(),
    };

    // Only send fields that actually changed.
    const changedFields = Object.fromEntries(
      Object.entries(payload).filter(
        ([key, value]) => value !== profile[key]
      )
    );

    if (Object.keys(changedFields).length === 0) {
      toast("No changes to save");
      setEditing(false);
      return;
    }

    try {
      setSaving(true);

      await profileApi.updateProfile(changedFields);
      await refreshUser();

      toast.success("Profile updated successfully");
      setEditing(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to update your profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarSelection = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG, WEBP or GIF image");
      event.target.value = "";
      return;
    }

    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
    }

    const preview = URL.createObjectURL(file);

    previewRef.current = preview;

    setSelectedFile(file);
    setAvatarPreview(preview);
  };

  const handleAvatarUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploadingAvatar(true);

      await profileApi.uploadAvatar(selectedFile);
      await refreshUser();

      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }

      setSelectedFile(null);
      setAvatarPreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      toast.success("Profile picture updated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to upload profile picture"
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    if (!password.currentPassword) {
      toast.error("Enter your current password");
      return;
    }

    if (password.newPassword.length < 8) {
      toast.error("New password must contain at least 8 characters");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setChangingPassword(true);

      await profileApi.changePassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });

      setPassword(initialPassword);

      toast.success("Password changed successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (authLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f2]">
        <FiLoader className="animate-spin text-3xl text-[#285c45]" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f8f7f2] px-5 text-center">
        <FiUser className="mb-4 text-5xl text-[#285c45]" />
        <h1 className="text-2xl font-semibold text-[#203c30]">
          Please sign in
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Sign in to view and manage your profile.
        </p>
        <Link
          href="/login"
          className="mt-6 rounded-full bg-[#285c45] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4835]"
        >
          Sign In
        </Link>
      </main>
    );
  }

  const now = Date.now();
  const endTime = subscription?.endDate
    ? new Date(subscription.endDate).getTime()
    : 0;

  const displayedAvatar =
    avatarPreview || getAvatarUrl(profile.avatar);

  // Active only when status is "active" AND endDate is in the future
  const isPremiumUser =
    subscription?.status === "active" && endTime > now;

  // Expired when a subscription record exists, is not active, and either status is "expired" or endDate has passed
  const isPremiumUserExpired =
    Boolean(subscription) &&
    !isPremiumUser &&
    (subscription?.status === "expired" || (endTime > 0 && endTime <= now));


  const subscriptionPlanName =
    subscription?.plan?.name || "Premium";

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page heading */}
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a47b45]">
            Your account
          </p>

          <h1 className="mt-2 font-serif text-4xl text-[#203c30] sm:text-5xl">
            My Profile
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
            Manage your personal information and account security
            in one place.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-[340px_1fr]">
          {/* Left profile card */}
          <aside className="h-fit overflow-hidden rounded-3xl border border-[#e9e4d9] bg-white shadow-sm">
            <div className="h-28 bg-gradient-to-r from-[#244c39] to-[#78977b]" />

            <div className="-mt-14 px-6 pb-7">
              <div className="relative mx-auto h-28 w-28">

                {displayedAvatar ? (
                  <img
                    src={displayedAvatar}
                    alt="Profile picture"
                    className="h-28 w-28 rounded-full border-4 border-white bg-[#f3f0e8] object-cover shadow-md"
                  />

                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-[#e9eee8] text-4xl font-semibold text-[#285c45] shadow-md">
                    {(profile.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  aria-label="Choose profile picture"
                  className="absolute bottom-1 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#285c45] text-white shadow transition hover:bg-[#1d4835] disabled:opacity-50"
                >
                  <FiCamera size={16} />
                </button>

              </div>
              <div className="flex justify-center items-end">
                {isPremiumUser && (
                  <>
                    <MdWorkspacePremium size={30} />
                    <marquee>
                      <h3 className="text-md text-blue-800">Your Subscription Is Active</h3>
                    </marquee>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleAvatarSelection}
              />

              <div className="mt-4 text-center">
                <h2 className="text-xl font-semibold text-[#203c30]">
                  {profile.name || "Your Name"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  @{profile.username}
                </p>

                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#edf3ed] px-3 py-1 text-xs font-medium capitalize text-[#285c45]">
                  <FiShield size={12} />
                  {profile.role}
                </span>


                {/* Subscription Membership */}
                <div className="mt-5">
                  {subscriptionLoading ? (
                    <div className="flex items-center justify-center gap-2 rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
                      <FiLoader className="animate-spin" /> Checking membership...
                    </div>
                  ) : subscriptionError ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
                      <p className="text-sm font-semibold text-amber-800">
                        Membership status unavailable
                      </p>
                      <p className="mt-1 text-xs text-amber-700">
                        Please refresh your profile to try again.
                      </p>
                    </div>
                  ) : isPremiumUser ? (
                    <div className="rounded-2xl border border-[#d8c18d] bg-gradient-to-br from-[#203b32] to-[#365b48] p-5 text-white shadow-md">
                      <div className="flex items-center justify-center gap-2">
                        <FiAward className="text-[#e5c98b]" size={22} />
                        <span className="text-sm font-bold tracking-wide text-[#f0dba9]">
                          PREMIUM USER
                        </span>
                      </div>
                      <p className="mt-3 text-center text-lg font-semibold capitalize">
                        {subscriptionPlanName} Plan
                      </p>
                      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-green-100">
                        <FiCheckCircle /> Subscription Active
                      </div>
                      <div className="mt-4 border-t border-white/15 pt-3 text-center">
                        <p className="text-xs text-white/65">Valid until</p>
                        <p className="mt-1 text-sm font-semibold">
                          {formatDate(subscription.endDate)}
                        </p>
                      </div>
                    </div>

                  ) : isPremiumUserExpired ? (
                    <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-[#3b2020] to-[#5b3636] p-5 text-white shadow-md">
                      <div className="flex items-center justify-center gap-2">
                        <FiAward className="text-red-300" size={22} />
                        <span className="text-sm font-bold tracking-wide text-red-200">
                          PLAN EXPIRED
                        </span>
                      </div>
                      <p className="mt-3 text-center text-lg font-semibold capitalize">
                        {subscriptionPlanName} Plan
                      </p>
                      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-red-200">
                        <FiX /> Subscription Expired
                      </div>
                      <div className="mt-4 border-t border-white/15 pt-3 text-center">
                        <p className="text-xs text-white/65">Expired on</p>
                        <p className="mt-1 text-sm font-semibold">
                          {formatDate(subscription.endDate)}
                        </p>
                      </div>
                      <div className="mt-4 text-center">
                        <Link
                          href="/premium"
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#3b2020] transition hover:bg-red-50"
                        >
                          Renew Plan
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-[#e9e4d9] bg-[#f8f7f2] p-5 text-center">
                      <div className="flex items-center justify-center gap-2 text-[#285c45]">
                        <FiShield size={20} />
                        <span className="text-sm font-bold">FREE USER</span>
                      </div>
                      <p className="mt-2 text-xs leading-5 text-gray-500">
                        Upgrade your membership to unlock premium wedding music and photography.
                      </p>
                      <Link
                        href="/premium"
                        className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#285c45] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1d4835]"
                      >
                        <FiAward /> Get Premium
                      </Link>
                    </div>
                  )}
                </div>

              </div>

              {selectedFile && (
                <div className="mt-5 rounded-xl bg-[#f6f7f2] p-3">
                  <p className="truncate text-xs text-gray-600">
                    {selectedFile.name}
                  </p>

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={handleAvatarUpload}
                      disabled={uploadingAvatar}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#285c45] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1d4835] disabled:opacity-60"
                    >
                      {uploadingAvatar ? (
                        <FiLoader className="animate-spin" />
                      ) : (
                        <FiCheckCircle />
                      )}
                      Upload
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (previewRef.current) {
                          URL.revokeObjectURL(previewRef.current);
                          previewRef.current = null;
                        }

                        setSelectedFile(null);
                        setAvatarPreview("");

                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      disabled={uploadingAvatar}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-7 border-t border-gray-100 pt-5">
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <FiCalendar className="text-[#a47b45]" />
                  <span>
                    Joined {formatDate(profile.createdAt)}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3 text-sm text-gray-500">
                  <FiMail className="text-[#a47b45]" />
                  <span className="min-w-0 break-all">
                    {profile.email}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Right content */}
          <div className="space-y-7">
            {/* Personal information */}
            <section className="rounded-3xl border border-[#e9e4d9] bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl text-[#203c30]">
                    Personal Information
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Your basic account details.
                  </p>
                </div>

                {!editing && (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#dce5dc] px-4 py-2 text-sm font-semibold text-[#285c45] transition hover:bg-[#f2f6f1]"
                  >
                    <FiEdit2 />
                    Edit Profile
                  </button>
                )}
              </div>

              <form onSubmit={handleProfileSave}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Full Name
                    </label>

                    <div className="relative">
                      <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={form.name}
                        disabled={!editing}
                        onChange={(e) =>
                          updateForm("name", e.target.value)
                        }
                        maxLength={60}
                        required
                        className="w-full rounded-xl border border-[#e7e5dd] bg-[#fafaf8] py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-[#78977b] disabled:cursor-not-allowed disabled:opacity-75"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Username
                    </label>

                    <div className="relative">
                      <FiAtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={form.username}
                        disabled={!editing}
                        onChange={(e) =>
                          updateForm("username", e.target.value)
                        }
                        maxLength={30}
                        required
                        className="w-full rounded-xl border border-[#e7e5dd] bg-[#fafaf8] py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-[#78977b] disabled:cursor-not-allowed disabled:opacity-75"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Email Address
                    </label>

                    <div className="relative">
                      <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        value={profile.email}
                        disabled
                        className="w-full rounded-xl border border-[#e7e5dd] bg-gray-100 py-3 pl-11 pr-4 text-sm text-gray-500"
                      />
                    </div>

                    <p className="mt-1.5 text-xs text-gray-400">
                      Email address cannot be changed here.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700">
                        About Me
                      </label>

                      <span className="text-xs text-gray-400">
                        {form.bio.length}/300
                      </span>
                    </div>

                    <textarea
                      rows={4}
                      value={form.bio}
                      disabled={!editing}
                      maxLength={300}
                      onChange={(e) =>
                        updateForm("bio", e.target.value)
                      }
                      placeholder="Tell us a little about yourself..."
                      className="w-full resize-none rounded-xl border border-[#e7e5dd] bg-[#fafaf8] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#78977b] disabled:cursor-not-allowed disabled:opacity-75"
                    />
                  </div>
                </div>

                {editing && (
                  <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                    >
                      <FiX />
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-full bg-[#285c45] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4835] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <FiLoader className="animate-spin" />
                      ) : (
                        <FiSave />
                      )}
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </form>
            </section>

            {/* Password section */}
            <section className="rounded-3xl border border-[#e9e4d9] bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-7">
                <h2 className="font-serif text-2xl text-[#203c30]">
                  Account Security
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Change your password to keep your account secure.
                </p>
              </div>

              <form onSubmit={handlePasswordChange}>
                <div className="space-y-5">
                  {[
                    {
                      key: "currentPassword",
                      label: "Current Password",
                    },
                    {
                      key: "newPassword",
                      label: "New Password",
                    },
                    {
                      key: "confirmPassword",
                      label: "Confirm New Password",
                    },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        {field.label}
                      </label>

                      <div className="relative">
                        <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                          type={showPasswords ? "text" : "password"}
                          value={password[field.key]}
                          onChange={(e) =>
                            updatePassword(field.key, e.target.value)
                          }
                          required
                          autoComplete="off"
                          className="w-full rounded-xl border border-[#e7e5dd] bg-[#fafaf8] py-3 pl-11 pr-12 text-sm outline-none transition focus:border-[#78977b]"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords((previous) => !previous)
                          }
                          aria-label={
                            showPasswords
                              ? "Hide passwords"
                              : "Show passwords"
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#285c45]"
                        >
                          {showPasswords ? (
                            <FiEyeOff />
                          ) : (
                            <FiEye />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-gray-400">
                    Use at least 8 characters for your new password.
                  </p>

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="inline-flex items-center gap-2 rounded-full bg-[#285c45] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4835] disabled:opacity-60"
                  >
                    {changingPassword ? (
                      <FiLoader className="animate-spin" />
                    ) : (
                      <FiLock />
                    )}
                    {changingPassword
                      ? "Updating..."
                      : "Update Password"}
                  </button>
                </div>
              </form>
            </section>

            {/* Quick links */}
            <section className="rounded-3xl border border-[#e9e4d9] bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-serif text-2xl text-[#203c30]">
                Your Activities
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Quickly access your account features.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Link
                  href="/favorites"
                  className="flex items-center gap-3 rounded-2xl border border-[#e9e4d9] p-4 transition hover:border-[#78977b] hover:bg-[#f6f8f4]"
                >
                  <FiHeart className="text-xl text-[#a47b45]" />
                  <span className="text-sm font-medium text-[#203c30]">
                    Favorites
                  </span>
                </Link>

                <Link
                  href="/notifications"
                  className="flex items-center gap-3 rounded-2xl border border-[#e9e4d9] p-4 transition hover:border-[#78977b] hover:bg-[#f6f8f4]"
                >
                  <FiBell className="text-xl text-[#a47b45]" />
                  <span className="text-sm font-medium text-[#203c30]">
                    Notifications
                  </span>
                </Link>

                <Link
                  href="/songs"
                  className="flex items-center gap-3 rounded-2xl border border-[#e9e4d9] p-4 transition hover:border-[#78977b] hover:bg-[#f6f8f4]"
                >
                  <FiMusic className="text-xl text-[#a47b45]" />
                  <span className="text-sm font-medium text-[#203c30]">
                    Explore Music
                  </span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
