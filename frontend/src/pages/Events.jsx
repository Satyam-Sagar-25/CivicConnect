import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  MapPin,
  Users,
  Plus,
  CheckCircle2,
  X,
  Sparkles,
  ImagePlus,
  Trash2
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";

const tabs = [
  { id: "upcoming", label: "Upcoming Events" },
  { id: "past", label: "Past Events" },
  { id: "my", label: "My Events" }
];

const categories = ["Environment", "Health", "Education", "Safety", "Community", "Others"];

export default function Events() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form states for new event
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Community");
  const [maxVolunteers, setMaxVolunteers] = useState(50);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await apiService.events.getEvents();
      if (res.success) {
        setEventsList(res.data);
      }
    } catch (err) {
      console.error("Error loading events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleJoin = async (eventId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const res = await apiService.events.toggleJoin(eventId);
      if (res.success) {
        setEventsList(prev => 
          prev.map(evt => 
            evt._id === eventId 
               ? { 
                  ...evt, 
                  volunteers: res.data.volunteers,
                  attendees: res.data.joined 
                    ? [...evt.attendees, user]
                    : evt.attendees.filter(a => (a._id || a) !== user._id)
                } 
              : evt
          )
        );
      }
    } catch (err) {
      console.error("Error joining event:", err);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be less than 10MB.');
      return;
    }

    setImageFile(file);
    setError('');
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !date || !time || !location.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setCreating(true);
    setError("");

    try {
      let payload;
      const formattedDate = new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
      const maxVols = parseInt(maxVolunteers) || 50;

      if (imageFile) {
        payload = new FormData();
        payload.append('title', title);
        payload.append('description', description);
        payload.append('date', formattedDate);
        payload.append('time', time);
        payload.append('location', location);
        payload.append('category', category);
        payload.append('maxVolunteers', maxVols);
        payload.append('image', imageFile);
      } else {
        payload = {
          title,
          description,
          date: formattedDate,
          time,
          location,
          category,
          maxVolunteers: maxVols,
        };
      }

      const res = await apiService.events.create(payload);

      if (res.success) {
        setShowModal(false);
        setTitle("");
        setDescription("");
        setDate("");
        setTime("");
        setLocation("");
        setCategory("Community");
        setMaxVolunteers(50);
        handleRemoveImage();
        fetchEvents(); // Reload events
      }
    } catch (err) {
      console.error("Error creating event:", err);
      setError("Failed to create event. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const filteredEvents = eventsList.filter((e) => {
    const isUserAttendee = e.attendees?.some(att => (att._id || att) === user?._id);
    if (activeTab === "my") return isUserAttendee;
    if (activeTab === "upcoming") return e.status === "upcoming";
    return e.status === "completed" || e.status === "past";
  });

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-semibold text-slate-800">Community Events</h1>
            <p className="text-slate-500 mt-1">Join events and make a difference.</p>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <button
                onClick={() => setActiveTab("my")}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors text-sm font-semibold cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                My Events
              </button>
            )}
            {(user?.role === "official" || user?.role === "admin") && (
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:bg-primary-dark hover:shadow-glow transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Event
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-glow"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-slate-500 text-xs mt-4 font-medium animate-pulse">Loading events...</p>
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredEvents.map((event, i) => {
              const hasJoined = event.attendees?.some(att => (att._id || att) === user?._id);
              return (
                <motion.div
                  key={event._id || event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <GlassCard hover className="overflow-hidden h-full flex flex-col justify-between">
                    <div>
                      <div className="relative h-48 overflow-hidden">
                        <img src={event.image || "/images/event-tree.jpg"} alt={event.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur-sm shadow-sm">
                          <p className="text-xs font-semibold text-slate-700">{event.date}</p>
                        </div>
                        <div className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-primary/90 backdrop-blur-sm shadow-sm">
                          <p className="text-xs font-semibold text-white">{event.time}</p>
                        </div>
                      </div>
                      
                      <div className="p-5 pb-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                            {event.category}
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-lg text-slate-800 mb-2">{event.title}</h3>
                        <p className="text-sm text-slate-500 mb-4 leading-relaxed line-clamp-3">{event.description}</p>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <div className="flex items-center gap-4 text-xs text-slate-500 mb-4 font-medium">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-primary" />
                          {event.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-primary" />
                          {event.volunteers}/{event.maxVolunteers} volunteers
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {event.attendees?.slice(0, 3).map((a, j) => (
                              <img key={j} src={a.avatar || "/images/avatar-default.jpg"} alt="" className="w-7 h-7 rounded-full border-2 border-white object-cover shadow-sm" />
                            ))}
                            {event.attendees?.length > 3 && (
                              <span className="w-7 h-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] text-slate-500 font-bold shadow-sm">
                                +{event.attendees.length - 3}
                              </span>
                            )}
                          </div>
                          <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${Math.min((event.volunteers / event.maxVolunteers) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                        
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleJoin(event._id)}
                          className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                            hasJoined
                              ? "bg-emerald-500 text-white shadow-glow"
                              : "bg-primary text-white hover:bg-primary-dark shadow-glow"
                          }`}
                        >
                          {hasJoined ? (
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Joined
                            </span>
                          ) : (
                            "Join Now"
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-12">No events found in this category.</p>
        )}

        {/* Create Event Modal */}
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden relative z-10 p-6 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                    <h3 className="font-display font-semibold text-lg text-slate-800">New Event Proposal</h3>
                  </div>
                  <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {error && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleCreateEvent} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Event Name</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Sector 8 Park Tree Planting Drive"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Detail the activities, required equipment, objectives..."
                      rows={3}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Time</label>
                      <input
                        type="text"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        placeholder="e.g. 8:00 AM - 12:00 PM"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Sector 8 Community Park, Green Ave"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Max Volunteers</label>
                      <input
                        type="number"
                        value={maxVolunteers}
                        onChange={(e) => setMaxVolunteers(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                      />
                    </div>
                  </div>

                  {/* Event Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Banner/Cover Image (optional)</label>
                    {imagePreview ? (
                      <div className="relative rounded-xl overflow-hidden border border-slate-200">
                        <img src={imagePreview} alt="Preview" className="w-full h-40 object-cover" />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer shadow-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-32 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-primary/40 transition-all cursor-pointer">
                        <ImagePlus className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="text-xs text-slate-400 font-medium">Click to upload an event banner</span>
                        <span className="text-xs text-slate-300 mt-0.5">JPG, PNG, GIF up to 10MB</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageSelect}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={creating}
                    className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition-colors cursor-pointer flex items-center justify-center mt-2"
                  >
                    {creating ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Post Event Proposal"
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </DashboardLayout>
  );
}
