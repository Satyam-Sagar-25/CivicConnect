import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router";
import {
  Search,
  Filter,
  MapPin,
  X,
  ChevronRight,
  Heart,
  Locate,
  Layers,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import StatusBadge from "@/components/shared/StatusBadge";
import apiService from "@/services/api";

// Leaflet CSS
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from "react-leaflet";
import L from "leaflet";

// Fix Leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const categories = ["All", "Roads", "Sanitation", "Electricity", "Drainage", "Water Supply", "Parks"];
const statuses = ["All", "Reported", "In Progress", "Resolved", "Under Review", "Assigned"];
const severities = ["All", "Low", "Medium", "High"];

const tileLayerOptions = {
  street: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    label: "Street",
  },
  dark: {
    url: "https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://www.stadiamaps.com/">Stadia Maps</a>',
    label: "Dark",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: '&copy; <a href="https://www.esri.com/">Esri</a>',
    label: "Satellite",
  },
};

// Custom colored map pin icons using SVG data URIs
function createPinIcon(color, size = 32) {
  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}">
      <path d="M12 0C7.03 0 3 4.03 3 9c0 6.75 9 15 9 15s9-8.25 9-15c0-4.97-4.03-9-9-9z" fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="12" cy="9" r="3.5" fill="white" opacity="0.9"/>
    </svg>
  `;
  return L.divIcon({
    html: svgIcon,
    className: "custom-map-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
  });
}

function getPinColor(issue) {
  if (issue.status === "resolved" || issue.status === "closed") return "#10b981";
  if (issue.status === "in-progress") return "#f59e0b";
  if (issue.status === "assigned") return "#8b5cf6";
  if (issue.severity === "high") return "#ef4444";
  if (issue.severity === "medium") return "#f59e0b";
  return "#3b82f6";
}

// Component to handle map interactions from outside
function MapController({ center, zoom, flyTo }) {
  const map = useMap();
  useEffect(() => {
    if (flyTo) {
      map.flyTo(flyTo, 16, { duration: 1.2 });
    }
  }, [flyTo, map]);
  return null;
}

// Component to handle locate-me functionality
function LocateControl() {
  const map = useMap();
  const handleLocate = () => {
    map.locate({ setView: true, maxZoom: 16 });
  };
  return (
    <div className="leaflet-top leaflet-right" style={{ marginTop: "80px", marginRight: "10px", zIndex: 1000 }}>
      <div className="leaflet-control">
        <button
          onClick={handleLocate}
          className="w-10 h-10 rounded-xl bg-white shadow-lg flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer border border-slate-200"
          title="My Location"
        >
          <Locate className="w-5 h-5 text-primary" />
        </button>
      </div>
    </div>
  );
}

export default function LiveMap() {
  const [issuesList, setIssuesList] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeStatus, setActiveStatus] = useState("All");
  const [activeSeverity, setActiveSeverity] = useState("All");
  const [mapStyle, setMapStyle] = useState("street");
  const [showLayerPicker, setShowLayerPicker] = useState(false);
  const [flyTo, setFlyTo] = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  // Default center: New Delhi
  const defaultCenter = [28.6139, 77.209];

  // Load issues from backend API
  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const res = await apiService.issues.getIssues({ limit: 100 });
        if (res.success) {
          setIssuesList(res.data);
        }
      } catch (err) {
        console.error("Error fetching map issues:", err);
      }
    };
    fetchIssues();
  }, []);

  // Attempt user geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
        () => {}
      );
    }
  }, []);

  // Filter issues
  const filteredIssues = issuesList.filter((issue) => {
    if (activeCategory !== "All" && issue.category !== activeCategory) return false;
    if (activeStatus !== "All") {
      const normalizedStatus = issue.status.replace(/-/g, " ");
      if (normalizedStatus !== activeStatus.toLowerCase()) return false;
    }
    if (activeSeverity !== "All" && issue.severity !== activeSeverity.toLowerCase()) return false;
    if (
      searchQuery &&
      !issue.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !issue.location.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  // Extract coordinates from issue
  const getCoords = (issue) => {
    if (issue.coordinates?.coordinates?.length === 2) {
      const [lng, lat] = issue.coordinates.coordinates; // GeoJSON: [lng, lat]
      if (lat && lng && lat !== 0 && lng !== 0) return [lat, lng];
    }
    // Generate spread-out fallback around Delhi
    const hash = (issue._id || issue.id || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    return [28.6139 + (hash % 50 - 25) * 0.002, 77.209 + ((hash * 7) % 50 - 25) * 0.002];
  };

  const handlePinClick = (issue) => {
    setSelectedIssue(issue);
    const coords = getCoords(issue);
    setFlyTo(coords);
  };

  const activeTile = tileLayerOptions[mapStyle];

  // Issue stats for legend
  const totalReported = filteredIssues.filter(
    (i) => i.status === "reported" || i.status === "pending"
  ).length;
  const totalInProgress = filteredIssues.filter((i) => i.status === "in-progress").length;
  const totalResolved = filteredIssues.filter(
    (i) => i.status === "resolved" || i.status === "closed"
  ).length;
  const totalHigh = filteredIssues.filter((i) => i.severity === "high").length;

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-3rem)] -m-6 relative overflow-hidden">
        {/* Leaflet Map */}
        <MapContainer
          center={userLocation || defaultCenter}
          zoom={13}
          className="absolute inset-0 z-0"
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
          attributionControl={false}
        >
          <TileLayer url={activeTile.url} attribution={activeTile.attribution} />
          <MapController flyTo={flyTo} />
          <LocateControl />

          {/* Issue markers */}
          {filteredIssues.map((issue) => {
            const coords = getCoords(issue);
            const color = getPinColor(issue);
            return (
              <Marker
                key={issue._id || issue.id}
                position={coords}
                icon={createPinIcon(color)}
                eventHandlers={{
                  click: () => handlePinClick(issue),
                }}
              >
                <Popup
                  className="custom-popup"
                  closeButton={false}
                  autoPan={false}
                >
                  <div className="min-w-[220px] p-2">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {issue.issueNumber}
                      </span>
                      <StatusBadge status={issue.status} size="sm" />
                    </div>
                    <h4 className="font-semibold text-sm text-slate-900 leading-tight">
                      {issue.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      <span className="truncate max-w-[180px]">{issue.location}</span>
                    </p>
                    {issue.severity && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          issue.severity === 'high' ? 'bg-red-100 text-red-700' :
                          issue.severity === 'medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>
                          {issue.severity}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {issue.votes || 0} supports
                        </span>
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* User location marker */}
          {userLocation && (
            <CircleMarker
              center={userLocation}
              radius={8}
              pathOptions={{
                color: "#3b82f6",
                fillColor: "#3b82f6",
                fillOpacity: 0.4,
                weight: 2,
              }}
            >
              <Popup>
                <span className="text-sm font-medium">Your location</span>
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>

        {/* Search Bar */}
        <div className="absolute top-6 left-6 right-6 z-[1000] max-w-xl">
          <div className="flex items-center gap-3">
            <div className="flex-1 glass-dark rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search location or issue..."
                className="flex-1 bg-transparent text-white placeholder:text-slate-400 outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className={`glass-dark rounded-2xl p-3 transition-colors cursor-pointer shadow-xl ${
                showFilters ? "bg-primary/20" : ""
              }`}
            >
              <Filter className={`w-5 h-5 ${showFilters ? "text-primary" : "text-white"}`} />
            </motion.button>
          </div>

          {/* Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="glass-dark rounded-2xl p-4 mt-3 space-y-3 overflow-hidden shadow-xl"
              >
                <div>
                  <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-semibold">Category</p>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          activeCategory === cat
                            ? "bg-primary text-white"
                            : "bg-white/10 text-slate-300 hover:bg-white/20"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-semibold">Status</p>
                    <div className="flex flex-wrap gap-2">
                      {statuses.map((stat) => (
                        <button
                          key={stat}
                          onClick={() => setActiveStatus(stat)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            activeStatus === stat
                              ? "bg-primary text-white"
                              : "bg-white/10 text-slate-300 hover:bg-white/20"
                          }`}
                        >
                          {stat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-semibold">Severity</p>
                    <div className="flex flex-wrap gap-2">
                      {severities.map((sev) => (
                        <button
                          key={sev}
                          onClick={() => setActiveSeverity(sev)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            activeSeverity === sev
                              ? "bg-primary text-white"
                              : "bg-white/10 text-slate-300 hover:bg-white/20"
                          }`}
                        >
                          {sev}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Layer Picker */}
        <div className="absolute top-6 right-6 z-[1000]">
          <div className="relative">
            <button
              onClick={() => setShowLayerPicker(!showLayerPicker)}
              className="w-10 h-10 rounded-xl glass-dark shadow-xl flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
              title="Map Style"
            >
              <Layers className="w-5 h-5 text-white" />
            </button>
            <AnimatePresence>
              {showLayerPicker && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -5 }}
                  className="absolute top-12 right-0 glass-dark rounded-xl shadow-xl overflow-hidden"
                >
                  {Object.entries(tileLayerOptions).map(([key, opt]) => (
                    <button
                      key={key}
                      onClick={() => {
                        setMapStyle(key);
                        setShowLayerPicker(false);
                      }}
                      className={`block w-full px-4 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        mapStyle === key ? "bg-primary/20 text-primary" : "text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-6 left-6 z-[1000]">
          <GlassCard className="px-4 py-3 border border-white/10">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mb-2">
              {filteredIssues.length} Issues
            </p>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span className="text-slate-300">{totalReported} New</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-300">{totalInProgress} Active</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-300">{totalResolved} Done</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-slate-300">{totalHigh} Critical</span>
              </span>
            </div>
          </GlassCard>
        </div>

        {/* Selected Issue Drawer */}
        <AnimatePresence>
          {selectedIssue && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="absolute bottom-6 right-6 md:w-96 z-[1000]"
            >
              <GlassCard className="p-5 border border-white/40 relative shadow-2xl">
                <button
                  onClick={() => {
                    setSelectedIssue(null);
                    setFlyTo(null);
                  }}
                  className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-450 hover:text-slate-700 hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-start gap-4 mb-4">
                  <img
                    src={selectedIssue.image || "/images/hero-city.jpg"}
                    alt={selectedIssue.title}
                    className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 pr-6">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      {selectedIssue.issueNumber}
                    </span>
                    <h3 className="font-display font-semibold text-slate-800 text-base truncate mt-0.5">
                      {selectedIssue.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <StatusBadge status={selectedIssue.status} size="sm" />
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                          selectedIssue.severity === "high"
                            ? "bg-red-100 text-red-700"
                            : selectedIssue.severity === "medium"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {selectedIssue.severity}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-slate-600 text-sm line-clamp-2 mb-4 leading-relaxed font-medium">
                  {selectedIssue.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500 font-semibold">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {selectedIssue.location.split(",")[0]}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                    {selectedIssue.votes || selectedIssue.supporters?.length || 0} supports
                  </span>
                </div>

                <Link
                  to={`/issues/${selectedIssue._id || selectedIssue.issueNumber?.replace("#", "")}`}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-primary text-white font-semibold text-sm mt-4 hover:bg-primary-dark transition-colors cursor-pointer"
                >
                  View Full Details
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
