import React, { useEffect, useState } from "react";
import { User, Mail, Save, ShieldCheck } from "lucide-react";
import { updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import toast from "react-hot-toast";
import { auth, db } from "../firebase/config";

const Profile = ({ user }) => {
  const localKey = `careercraft_profile_${user?.uid || "guest"}`;
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [targetRole, setTargetRole] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(user?.displayName || "");
    const loadProfile = async () => {
      try {
        if (db && user?.uid) {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const d = snap.data();
            setTargetRole(d.targetRole || "");
            setBio(d.bio || "");
            return;
          }
        }
      } catch {
        // fallback to localStorage
      }
      try {
        const raw = window.localStorage.getItem(localKey);
        if (raw) {
          const d = JSON.parse(raw);
          setTargetRole(d.targetRole || "");
          setBio(d.bio || "");
        }
      } catch {
        // ignore
      }
    };
    loadProfile();
  }, [user?.uid, user?.displayName, localKey]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (auth?.currentUser && displayName.trim() !== (user?.displayName || "")) {
        await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      }
      const profileData = {
        displayName: displayName.trim(),
        email: user?.email || "",
        targetRole: targetRole.trim(),
        bio: bio.trim(),
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(localKey, JSON.stringify(profileData));
      if (db && user?.uid) {
        try {
          await setDoc(doc(db, "users", user.uid), profileData, { merge: true });
        } catch (err) {
          console.warn("Firestore profile save fallback:", err.message);
        }
      }
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <User className="h-7 w-7 text-blue-600" />
          Account Profile
        </h1>

        <div className="card p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-6">
            <div>
              <p className="text-lg font-semibold text-gray-900">{displayName || "CareerCraft User"}</p>
              <p className="text-sm text-gray-600 flex items-center gap-1.5 mt-1">
                <Mail className="h-4 w-4 text-gray-400" />
                {user?.email || "No email"}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 w-fit">
              <ShieldCheck className="h-4 w-4" />
              Firebase Authenticated
            </span>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your full name"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Job Role</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Full-Stack Developer"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Bio</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your background and career goals..."
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
