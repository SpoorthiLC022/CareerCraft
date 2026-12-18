import React, { useEffect, useState } from "react";
import { Users, Plus, Trash2, Search, Info } from "lucide-react";
import toast from "react-hot-toast";
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import { db } from "../firebase/config";

const SkillSwap = ({ user }) => {
  const storageKey = `careercraft_skillswap_${user?.uid || "guest"}`;
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState("");
  const [teachSkill, setTeachSkill] = useState("");
  const [learnSkill, setLearnSkill] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        if (db) {
          const q = query(collection(db, "skillswap"), orderBy("createdAt", "desc"));
          const snap = await getDocs(q);
          if (active) {
            setListings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.warn("Firestore skillswap unavailable, falling back to localStorage:", err.message);
      }

      try {
        const raw = window.localStorage.getItem(storageKey);
        if (active) setListings(raw ? JSON.parse(raw) : []);
      } catch {
        if (active) setListings([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [storageKey]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!teachSkill.trim() || !learnSkill.trim()) {
      return toast.error("Enter both a skill you can teach and a skill you want to learn.");
    }

    const entry = {
      uid: user?.uid || "guest",
      authorName: user?.displayName || user?.email?.split("@")[0] || "Member",
      authorEmail: user?.email || "",
      teachSkill: teachSkill.trim(),
      learnSkill: learnSkill.trim(),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      if (db && user?.uid) {
        const ref = await addDoc(collection(db, "skillswap"), entry);
        setListings((prev) => [{ id: ref.id, ...entry }, ...prev]);
      } else {
        const localItem = { id: String(Date.now()), ...entry };
        const updated = [localItem, ...listings];
        setListings(updated);
        window.localStorage.setItem(storageKey, JSON.stringify(updated));
      }
      setTeachSkill("");
      setLearnSkill("");
      setNotes("");
      toast.success("SkillSwap listing posted!");
    } catch (err) {
      const localItem = { id: String(Date.now()), ...entry };
      const updated = [localItem, ...listings];
      setListings(updated);
      window.localStorage.setItem(storageKey, JSON.stringify(updated));
      toast.success("Saved locally (Firestore write unavailable).");
    }
  };

  const handleDelete = async (id) => {
    try {
      if (db && user?.uid) {
        await deleteDoc(doc(db, "skillswap", id));
      }
    } catch {
      // ignore if local-only
    }
    const updated = listings.filter((item) => item.id !== id);
    setListings(updated);
    window.localStorage.setItem(storageKey, JSON.stringify(updated));
    toast.success("Listing removed");
  };

  const filtered = listings.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.teachSkill.toLowerCase().includes(q) ||
      item.learnSkill.toLowerCase().includes(q) ||
      (item.authorName || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <Users className="h-7 w-7 text-purple-600" />
            SkillSwap Exchange
          </h1>
          <p className="text-gray-600">
            Post skills you can mentor others in and skills you want to learn.
          </p>
        </div>

        <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl flex items-start gap-3 text-sm text-purple-900">
          <Info className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
          <span>
            Listings sync with Firebase Firestore when configured (with localStorage fallback). Real-time peer messaging/scheduling is not yet implemented.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleCreate} className="card p-6 space-y-4 h-fit">
            <h2 className="text-lg font-bold text-gray-900">Post a SkillSwap</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Skill I Can Teach</label>
              <input
                type="text"
                required
                value={teachSkill}
                onChange={(e) => setTeachSkill(e.target.value)}
                placeholder="e.g., React, Python, SQL"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Skill I Want to Learn</label>
              <input
                type="text"
                required
                value={learnSkill}
                onChange={(e) => setLearnSkill(e.target.value)}
                placeholder="e.g., Docker, System Design"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Availability or preferred format..."
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
              <Plus className="h-4 w-4" />
              Post Listing
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search skills or members..."
                className="input-field pl-10"
              />
            </div>

            {loading ? (
              <div className="card p-8 text-center text-gray-500">Loading SkillSwap listings...</div>
            ) : filtered.length > 0 ? (
              filtered.map((item) => (
                <div key={item.id} className="card p-5 flex justify-between items-start gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Offers: {item.teachSkill}
                      </span>
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        Wants: {item.learnSkill}
                      </span>
                    </div>
                    {item.notes && <p className="text-sm text-gray-700 mb-2">{item.notes}</p>}
                    <p className="text-xs text-gray-500">
                      Posted by {item.authorName}
                      {item.createdAt ? ` • ${new Date(item.createdAt).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  {item.uid === (user?.uid || "guest") && (
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Delete listing"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="card p-8 text-center text-gray-500">
                No SkillSwap listings yet. Create the first one on the left!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillSwap;
