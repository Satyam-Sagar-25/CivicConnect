import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  Clock,
  ThumbsUp,
  MessageCircle,
  Eye,
  Plus,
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
  { id: "trending", label: "Trending", icon: TrendingUp, queryKey: { trending: "true" } },
  { id: "popular", label: "Popular", icon: ThumbsUp, queryKey: { sort: "-likes" } },
  { id: "newest", label: "Newest", icon: Clock, queryKey: { sort: "-createdAt" } }
];

const categories = ["Infrastructure", "Sanitation", "Development", "Electricity", "Safety", "Environment", "Health", "Education", "Others"];

export default function Discussions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("trending");
  const [discussionsList, setDiscussionsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // New discussion form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Others");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Detailed view / Drawer state
  const [discussionDetail, setDiscussionDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [discussionComments, setDiscussionComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [replyingCommentId, setReplyingCommentId] = useState(null);
  const [replyCommentText, setReplyCommentText] = useState("");

  const fetchDiscussions = useCallback(async () => {
    setLoading(true);
    try {
      const activeFilter = tabs.find(t => t.id === activeTab)?.queryKey || {};
      const res = await apiService.discussions.getDiscussions(activeFilter);
      if (res.success) {
        setDiscussionsList(res.data);
      }
    } catch (err) {
      console.error("Error loading discussions:", err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchDiscussions();
  }, [fetchDiscussions]);

  const handleLike = async (e, discussionId) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await apiService.discussions.toggleLike(discussionId);
      if (res.success) {
        setDiscussionsList(prev => 
          prev.map(disc => 
            disc._id === discussionId 
              ? { 
                  ...disc, 
                  likes: res.data.likes, 
                  likedBy: res.data.liked ? [...disc.likedBy, user._id] : disc.likedBy.filter(id => id !== user._id) 
                } 
              : disc
          )
        );
      }
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  const handleOpenDiscussion = async (id) => {
    // Optimistically update views in client list for instant feedback
    setDiscussionsList(prev =>
      prev.map(disc => disc._id === id ? { ...disc, views: disc.views + 1 } : disc)
    );
    setLoadingDetail(true);
    try {
      const res = await apiService.discussions.getById(id);
      if (res.success) {
        setDiscussionDetail(res.data);
        setDiscussionComments(res.data.comments || []);
      }
    } catch (err) {
      console.error("Error loading discussion details:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handlePostDiscussionComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim() || !discussionDetail) return;
    setPostingComment(true);
    try {
      const res = await apiService.discussions.addComment(discussionDetail._id, newCommentText);
      if (res.success) {
        setNewCommentText("");
        setDiscussionComments(prev => [res.data, ...prev]);
        setDiscussionsList(prev => 
          prev.map(disc => 
            disc._id === discussionDetail._id ? { ...disc, replies: disc.replies + 1 } : disc
          )
        );
        setDiscussionDetail(prev => prev ? { ...prev, replies: prev.replies + 1 } : null);
      }
    } catch (err) {
      console.error("Error posting discussion comment:", err);
    } finally {
      setPostingComment(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editingCommentText.trim() || !discussionDetail) return;
    try {
      const res = await apiService.discussions.updateComment(discussionDetail._id, commentId, editingCommentText);
      if (res.success) {
        setDiscussionComments(prev => prev.map(c => c._id === commentId ? res.data : c));
        setEditingCommentId(null);
        setEditingCommentText("");
      }
    } catch (err) {
      console.error("Error editing comment:", err);
      alert("Failed to edit comment.");
    }
  };

  const handlePostReply = async (parentId) => {
    if (!replyCommentText.trim() || !discussionDetail) return;
    try {
      const res = await apiService.discussions.addComment(discussionDetail._id, replyCommentText, parentId);
      if (res.success) {
        setDiscussionComments(prev => [...prev, res.data]);
        setReplyCommentText("");
        setReplyingCommentId(null);
        setDiscussionsList(prev => 
          prev.map(disc => 
            disc._id === discussionDetail._id ? { ...disc, replies: disc.replies + 1 } : disc
          )
        );
        setDiscussionDetail(prev => prev ? { ...prev, replies: prev.replies + 1 } : null);
      }
    } catch (err) {
      console.error("Error posting reply:", err);
      alert("Failed to post reply.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!discussionDetail) return;
    if (window.confirm("Are you sure you want to delete this reply?")) {
      try {
        const res = await apiService.discussions.deleteComment(discussionDetail._id, commentId);
        if (res.success) {
          const childReplies = discussionComments.filter(c => c.parentId === commentId || (c.parentId && (c.parentId._id || c.parentId) === commentId));
          const deletedCount = 1 + childReplies.length;
          
          setDiscussionComments(prev => prev.filter(c => c._id !== commentId && c.parentId !== commentId && (c.parentId && (c.parentId._id || c.parentId) !== commentId)));
          setDiscussionsList(prev => 
            prev.map(disc => 
              disc._id === discussionDetail._id ? { ...disc, replies: Math.max(0, disc.replies - deletedCount) } : disc
            )
          );
          setDiscussionDetail(prev => prev ? { ...prev, replies: Math.max(0, prev.replies - deletedCount) } : null);
        }
      } catch (err) {
        console.error("Error deleting comment:", err);
      }
    }
  };

  const handleDeleteDiscussion = async (e, discussionId) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this discussion post?")) {
      try {
        const res = await apiService.discussions.delete(discussionId);
        if (res.success) {
          setDiscussionsList(prev => prev.filter(d => d._id !== discussionId));
          if (discussionDetail?._id === discussionId) {
            setDiscussionDetail(null);
          }
        }
      } catch (err) {
        console.error("Error deleting discussion:", err);
      }
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be less than 10MB.');
      return;
    }

    setImageFile(file);
    setError('');
    // Create preview URL
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  const handleCreateDiscussion = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Please fill in both title and content fields.");
      return;
    }
    
    setCreating(true);
    setError("");
    setUploadProgress(0);

    try {
      let payload;
      if (imageFile) {
        // Use FormData for file upload
        payload = new FormData();
        payload.append('title', title);
        payload.append('content', content);
        payload.append('category', category);
        payload.append('coverImage', imageFile);
      } else {
        payload = { title, content, category };
      }

      const res = await apiService.discussions.create(payload);

      if (res.success) {
        setShowModal(false);
        setTitle("");
        setContent("");
        setCategory("Others");
        handleRemoveImage();
        setActiveTab("newest"); // Switch tab to newest so new post is immediately shown!
        fetchDiscussions(); // Reload discussions list
      }
    } catch (err) {
      console.error("Error creating discussion:", err);
      setError("Failed to post discussion. Please try again.");
    } finally {
      setCreating(false);
      setUploadProgress(0);
    }
  };

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-semibold text-slate-800">Community Discussions</h1>
            <p className="text-slate-500 mt-1">Share, discuss and solve together.</p>
          </div>
          <button
            onClick={() => {
              if (!user) {
                navigate("/login");
              } else {
                setShowModal(true);
              }
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:bg-primary-dark hover:shadow-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Discussion
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-glow"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Discussions List */}
        {loading ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-slate-500 text-xs mt-4 font-medium animate-pulse">Loading discussions...</p>
          </div>
        ) : discussionsList.length > 0 ? (
          <div className="space-y-4">
            {discussionsList.map((discussion, i) => {
              const isLiked = discussion.likedBy?.some(id => id.toString() === user?._id?.toString());
              return (
                <motion.div
                  key={discussion._id || discussion.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <GlassCard hover className="overflow-hidden cursor-pointer" onClick={() => handleOpenDiscussion(discussion._id)}>
                    <div className="flex flex-col sm:flex-row">
                      <div className="sm:w-48 h-32 sm:h-auto flex-shrink-0">
                        <img src={discussion.coverImage || "/images/event-park.jpg"} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 p-5">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {discussion.trending && (
                              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-semibold">
                                Trending
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                              {discussion.category}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-start gap-4 mb-2">
                          <div className="flex-1">
                            <h3 className="font-display font-semibold text-lg text-slate-800 hover:text-primary transition-colors">
                              {discussion.title}
                            </h3>
                          </div>
                          {(user && ((discussion.author?._id || discussion.author) === user._id || user?.role === 'moderator' || user?.role === 'admin')) && (
                            <button
                              onClick={(e) => handleDeleteDiscussion(e, discussion._id)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 hover:text-red-700 transition-colors cursor-pointer flex-shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 line-clamp-2 mb-3 leading-relaxed">{discussion.content}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img src={discussion.author?.avatar || "/images/avatar-default.jpg"} alt="" className="w-6 h-6 rounded-full object-cover" />
                            <span className="text-sm text-slate-600 font-medium">{discussion.author?.name}</span>
                            <span className="text-xs text-slate-400">
                              {new Date(discussion.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              <MessageCircle className="w-3.5 h-3.5" /> {discussion.replies}
                            </span>
                            <button
                              onClick={(e) => handleLike(e, discussion._id)}
                              className={`flex items-center gap-1 cursor-pointer transition-colors ${
                                isLiked ? "text-primary font-semibold" : "hover:text-primary"
                              }`}
                            >
                              <ThumbsUp className="w-3.5 h-3.5" /> {discussion.likes}
                            </button>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" /> {discussion.views}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-12">No discussions found in this section.</p>
        )}

        {/* Create Discussion Modal */}
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden relative z-10 p-6"
              >
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                    <h3 className="font-display font-semibold text-lg text-slate-800">New Discussion</h3>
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

                <form onSubmit={handleCreateDiscussion} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. How to install community solar panels?"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                  </div>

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
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Content</label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Share your thoughts or proposal..."
                      rows={5}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm resize-none"
                    />
                  </div>

                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Cover Image (optional)</label>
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
                        <span className="text-xs text-slate-400 font-medium">Click to upload an image</span>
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
                    className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition-colors cursor-pointer flex items-center justify-center"
                  >
                    {creating ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Post Discussion"
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Discussion Detail Modal/Drawer */}
      <AnimatePresence>
        {discussionDetail && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setDiscussionDetail(null)} />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative z-10 w-full max-w-lg bg-white h-screen shadow-2xl flex flex-col justify-between discussion-drawer"
            >
              {/* Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  {discussionDetail.category}
                </span>
                <button
                  onClick={() => setDiscussionDetail(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <h2 className="font-display font-semibold text-2xl text-slate-800 mb-3">{discussionDetail.title}</h2>
                  <div className="flex items-center gap-3 text-slate-500 text-sm mb-4">
                    <img src={discussionDetail.author?.avatar || "/images/avatar-default.jpg"} alt="" className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <p className="font-medium text-slate-700">{discussionDetail.author?.name}</p>
                      <p className="text-xs text-slate-400">Score: {discussionDetail.author?.communityScore || 0}</p>
                    </div>
                  </div>
                  {discussionDetail.coverImage && (
                    <img src={discussionDetail.coverImage} alt="" className="w-full h-48 object-cover rounded-2xl mb-4 border border-slate-100" />
                  )}
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    {discussionDetail.content}
                  </p>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                  <h3 className="font-display font-semibold text-slate-800 text-sm uppercase tracking-wider">Replies ({discussionComments.length})</h3>
                  
                  <div className="space-y-4">
                    {(() => {
                      const rootComments = discussionComments.filter(c => !c.parentId);
                      return rootComments.map((cmt) => {
                        const replies = discussionComments.filter(c => c.parentId && (c.parentId._id || c.parentId) === cmt._id);
                        const isCommentOwner = user && cmt.user && (cmt.user._id || cmt.user) === user._id;
                        const isModerator = user?.role === 'moderator' || user?.role === 'admin';
                        const isEditing = editingCommentId === cmt._id;
                        const isReplying = replyingCommentId === cmt._id;

                        return (
                          <div key={cmt._id || cmt.id} className="space-y-2">
                            {/* Root Comment Box */}
                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 relative group">
                              <div className="flex gap-3">
                                <img src={cmt.user?.avatar || "/images/avatar-default.jpg"} alt="" className="w-7 h-7 rounded-full object-cover" />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-700">{cmt.user?.name}</span>
                                    <span className="text-[10px] text-slate-400 font-semibold">{new Date(cmt.createdAt).toLocaleDateString()}</span>
                                  </div>
                                  
                                  {isEditing ? (
                                    <div className="mt-1.5 flex gap-2">
                                      <input
                                        type="text"
                                        value={editingCommentText}
                                        onChange={(e) => setEditingCommentText(e.target.value)}
                                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary"
                                      />
                                      <button
                                        onClick={() => handleEditComment(cmt._id)}
                                        className="px-2.5 py-1.5 bg-primary text-white text-[10px] font-bold rounded-lg cursor-pointer"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingCommentId(null)}
                                        className="px-2.5 py-1.5 bg-slate-200 text-slate-600 text-[10px] font-bold rounded-lg cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{cmt.content}</p>
                                  )}

                                  {/* Action links */}
                                  {!isEditing && (
                                    <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400 font-semibold">
                                      {user && (
                                        <button 
                                          onClick={() => {
                                            setReplyingCommentId(isReplying ? null : cmt._id);
                                            setReplyCommentText("");
                                          }} 
                                          className="hover:text-primary cursor-pointer"
                                        >
                                          Reply
                                        </button>
                                      )}
                                      {isCommentOwner && (
                                        <button 
                                          onClick={() => {
                                            setEditingCommentId(cmt._id);
                                            setEditingCommentText(cmt.content);
                                          }} 
                                          className="hover:text-primary cursor-pointer"
                                        >
                                          Edit
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              {/* Delete button (Root level) */}
                              {(isCommentOwner || isModerator) && !isEditing && (
                                <button
                                  onClick={() => handleDeleteComment(cmt._id)}
                                  className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity cursor-pointer p-1"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            {/* Reply Input Form */}
                            {isReplying && (
                              <div className="ml-10 p-2 rounded-xl bg-slate-50 border border-slate-100 flex gap-2 animate-in fade-in duration-200">
                                <input
                                  type="text"
                                  value={replyCommentText}
                                  onChange={(e) => setReplyCommentText(e.target.value)}
                                  placeholder={`Reply to ${cmt.user?.name}...`}
                                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-primary"
                                />
                                <button
                                  onClick={() => handlePostReply(cmt._id)}
                                  className="px-3 py-1.5 bg-primary text-white text-[10px] font-bold rounded-lg cursor-pointer"
                                >
                                  Send
                                </button>
                              </div>
                            )}

                            {/* Indented Replies List */}
                            {replies.length > 0 && (
                              <div className="ml-10 space-y-2 border-l-2 border-slate-100 pl-3">
                                {replies.map((reply) => {
                                  const isReplyOwner = user && reply.user && (reply.user._id || reply.user) === user._id;
                                  const isReplyModerator = user?.role === 'moderator' || user?.role === 'admin';
                                  const isEditingReply = editingCommentId === reply._id;

                                  return (
                                    <div key={reply._id || reply.id} className="p-3 rounded-2xl bg-slate-50/70 border border-slate-100/50 relative group">
                                      <div className="flex gap-2.5">
                                        <img src={reply.user?.avatar || "/images/avatar-default.jpg"} alt="" className="w-6 h-6 rounded-full object-cover" />
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-slate-700">{reply.user?.name}</span>
                                            <span className="text-[9px] text-slate-400 font-semibold">{new Date(reply.createdAt).toLocaleDateString()}</span>
                                          </div>
                                          
                                          {isEditingReply ? (
                                            <div className="mt-1 flex gap-2">
                                              <input
                                                type="text"
                                                value={editingCommentText}
                                                onChange={(e) => setEditingCommentText(e.target.value)}
                                                className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-primary"
                                              />
                                              <button
                                                onClick={() => handleEditComment(reply._id)}
                                                className="px-2 py-1 bg-primary text-white text-[9px] font-bold rounded-md cursor-pointer"
                                              >
                                                Save
                                              </button>
                                              <button
                                                onClick={() => setEditingCommentId(null)}
                                                className="px-2 py-1 bg-slate-200 text-slate-600 text-[9px] font-bold rounded-md cursor-pointer"
                                              >
                                                Cancel
                                              </button>
                                            </div>
                                          ) : (
                                            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{reply.content}</p>
                                          )}

                                          {/* Action links for reply */}
                                          {isReplyOwner && !isEditingReply && (
                                            <div className="flex items-center gap-3 mt-1.5 text-[9px] text-slate-400 font-semibold">
                                              <button 
                                                onClick={() => {
                                                  setEditingCommentId(reply._id);
                                                  setEditingCommentText(reply.content);
                                                }} 
                                                className="hover:text-primary cursor-pointer"
                                              >
                                                Edit
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      {/* Delete button (Reply level) */}
                                      {(isReplyOwner || isReplyModerator) && !isEditingReply && (
                                        <button
                                          onClick={() => handleDeleteComment(reply._id)}
                                          className="absolute right-2.5 top-2.5 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity cursor-pointer p-0.5"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}
                    {discussionComments.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-6">No replies yet. Start the conversation!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Input */}
              <div className="p-4 border-t border-slate-100 bg-slate-50">
                {user ? (
                  <form onSubmit={handlePostDiscussionComment} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Type a reply..."
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    <button
                      type="submit"
                      disabled={postingComment}
                      className="px-4 py-2 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark cursor-pointer disabled:bg-primary/50"
                    >
                      Reply
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-2">
                    <p className="text-xs text-slate-500 font-medium">
                      Please <Link to="/login" className="text-primary hover:underline font-semibold">login</Link> to reply.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
