import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "../Components/NavBar";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";


export default function Dashboard() {
  const [availableDevices, setAvailableDevices] = useState([]);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [usageHistory, setUsageHistory] = useState([]);
  const email = localStorage.getItem("email");
  
  // ---- Session timing (start at connect, stop at disconnect) ----
  const [sessionStart, setSessionStart] = useState(null);
  const makeKey = (name) => `sessionStart:${name}`;
  const saveStart = (name, ts) => localStorage.setItem(makeKey(name), String(ts));
  const loadStart = (name) => {
    const v = localStorage.getItem(makeKey(name));
    return v ? Number(v) : null;
  };
  const clearStart = (name) => localStorage.removeItem(makeKey(name));

  // -----------------------------
  // Fetch Devices & Usage
  // -----------------------------
  const fetchAvailableDevices = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/devices/available");
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setAvailableDevices(data);
      console.log(data);
    } catch (err) {
      console.error("Error fetching devices:", err);
    }
  };

  const fetchUsageHistory = async () => {
    if (!email) return;
    try {
      const res = await fetch(`http://localhost:8080/api/devices/usage/${email}`);
      const data = await res.json();
      const history = Object.entries(data).map(([date, devices]) => ({
        date,
        ...devices
      }));
      setUsageHistory(history);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const fetchData = () => {
      fetchAvailableDevices();
      fetchUsageHistory();
    };
    fetchData();
    const interval = setInterval(fetchData, 5000); // every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // -----------------------------
  // Device Connect / Disconnect
  // -----------------------------
  const connectDevice = async (device) => {
    try {
      const res = await fetch(
        `http://localhost:8080/api/devices/connect/${device.name}?email=${email}`,
        { method: "POST" }
      );
      const data = await res.json();
      setConnectedDevice(data);

      // record start time (persist so refresh won't lose the session)
      const ts = Date.now();
      setSessionStart(ts);
      saveStart(device.name, ts);

      fetchUsageHistory();
    } catch (err) {
      console.error(err);
    }
  };

  const disconnectDevice = async () => {
    if (!connectedDevice) return;
    try {
      // compute minutes = (end - start)/60000
      const start = sessionStart ?? loadStart(connectedDevice.name);
      const end = Date.now();
      const minutes = start ? (end - start) / 60000 : 0;
      const usageMinutes = Math.max(0, Number(minutes.toFixed(2)));

      await fetch(
        `http://localhost:8080/api/devices/disconnect/${connectedDevice.name}?email=${email}&usageHours=${usageMinutes}`,
        { method: "POST" }
      );

      setConnectedDevice(null);
      setSessionStart(null);
      clearStart(connectedDevice.name);

      fetchUsageHistory();
    } catch (err) {
      console.error(err);
    }
  };

  // -----------------------------
  // Fan Controls
  // -----------------------------
  const toggleGlobalPower = async () => {
    if (!connectedDevice) return;
    try {
      const res = await fetch(
        `http://localhost:8080/api/devices/${connectedDevice.name}/globalPower?power=${!connectedDevice.globalPower}`,
        { method: "POST" }
      );
      setConnectedDevice(await res.json());
      fetchUsageHistory();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleFanPower = async (index) => {
    if (!connectedDevice) return;
    try {
      const res = await fetch(
        `http://localhost:8080/api/devices/${connectedDevice.name}/fan/${index}/power?power=${!connectedDevice.fans[index].power}`,
        { method: "POST" }
      );
      setConnectedDevice(await res.json());
      fetchUsageHistory();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSpeedChange = async (index, value) => {
    if (!connectedDevice) return;
    try {
      const res = await fetch(
        `http://localhost:8080/api/devices/${connectedDevice.name}/fan/${index}/speed?speed=${value}`,
        { method: "POST" }
      );
      setConnectedDevice(await res.json());
      fetchUsageHistory();
    } catch (err) {
      console.error(err);
    }
  };

  const activateBoost = async (index) => {
    if (!connectedDevice) return;
    const duration = connectedDevice.fans[index].boostTime;
    try {
      const res = await fetch(
        `http://localhost:8080/api/devices/${connectedDevice.name}/fan/${index}/boost?duration=${duration}`,
        { method: "POST" }
      );
      setConnectedDevice(await res.json());
      fetchUsageHistory();
    } catch (err) {
      console.error(err);
    }
  };
const emailNorm = (email || "").trim().toLowerCase();
  const chartDataAll = (usageHistory || []).map((d, i) => ({
    date: d?.date ?? String(i + 1),
    userEmail: d?.userEmail ?? d?.email ?? null,
    usageHours: Number(d?.usageHours) || 0,
  }));
  const filteredChartData = chartDataAll.filter(
    (d) => (d.userEmail || "").trim().toLowerCase() === emailNorm
  );
  const finalChartData =
    filteredChartData.length ? filteredChartData : chartDataAll.slice(-12);
  // -----------------------------
  // Enhanced Custom Chart Components
  // -----------------------------
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/95 backdrop-blur-xl border border-white/20 rounded-2xl p-5 shadow-2xl ring-1 ring-black/5"
        >
          <p className="text-gray-800 font-bold text-lg mb-3 border-b border-gray-100 pb-2">{`Date: ${label}`}</p>
          <div className="space-y-2">
            {payload.map((entry, index) => (
              <div key={index} className="flex items-center gap-3 text-sm">
                <div
                  className="w-4 h-4 rounded-lg shadow-md transform rotate-45"
                  style={{ 
                    backgroundColor: entry.color,
                    background: `linear-gradient(135deg, ${entry.color}dd, ${entry.color})`
                  }}
                />
                <span className="font-semibold text-gray-700 min-w-[120px]">
                  {entry.dataKey.replace('_', ' ').toUpperCase()}:
                </span>
                <span className="text-gray-900 font-bold bg-gradient-to-r from-gray-100 to-gray-50 px-3 py-1 rounded-lg">
                  {entry.value} hours
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap justify-center gap-4 mt-6 mb-2"
    >
      {payload.map((entry, index) => (
        <motion.div 
          key={index} 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-3 px-4 py-2.5 bg-white/80 backdrop-blur-md rounded-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <div
            className="w-4 h-4 rounded-lg transform rotate-45 shadow-md"
            style={{ 
              background: `linear-gradient(135deg, ${entry.color}dd, ${entry.color})`,
              boxShadow: `0 2px 8px ${entry.color}40`
            }}
          />
          <span className="text-sm font-bold text-gray-800 tracking-wide">
            {entry.dataKey.replace('_', ' ').toUpperCase()}
          </span>
        </motion.div>
      ))}
    </motion.div>
  );

  const CustomActiveDot = ({ cx, cy, fill, stroke }) => (
    <g>
      <circle 
        cx={cx} 
        cy={cy} 
        r={8} 
        fill={fill} 
        stroke="white" 
        strokeWidth={4} 
        className="drop-shadow-2xl animate-pulse"
        style={{ filter: `drop-shadow(0 0 6px ${fill})` }}
      />
      <circle 
        cx={cx} 
        cy={cy} 
        r={14} 
        fill={fill} 
        opacity={0.3} 
        className="animate-ping"
      />
    </g>
  );

  const Footer = () => (
    <footer className="w-full bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 text-gray-700 text-center py-8 mt-16 shadow-inner border-t border-gray-300/30">
      <div className="max-w-6xl mx-auto px-6">
        <p className="text-sm font-medium">
          &copy; {new Date().getFullYear()} Fog Remover. All rights reserved.
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Smart Fan Control System • Precision Engineering • Energy Efficient
        </p>
      </div>
    </footer>
  );

  // -----------------------------
  // Enhanced Render
  // -----------------------------
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 text-gray-800 flex flex-col items-center pt-28 font-sans overflow-x-hidden">
      <Navbar />

      {/* Enhanced Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-200/50 to-transparent blur-3xl -z-10" />
        <h1 className="text-5xl md:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 mb-4">
          Smart Fan Control
        </h1>
        <p className="text-gray-600 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
          Advanced precision control for your connected fan ecosystem with real-time analytics
        </p>
      </motion.div>

      {!connectedDevice && (
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-6xl px-6 mb-12"
        >
          <div className="bg-gradient-to-br from-white/90 via-white/70 to-white/50 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/30 ring-1 ring-black/5 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-full -translate-x-16 -translate-y-16 blur-2xl" />
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-gradient-to-tr from-gray-400/10 to-gray-600/10 rounded-full translate-x-20 translate-y-20 blur-2xl" />
            
            <div className="relative z-10 text-center mb-8">
              <h3 className="text-2xl font-black bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent mb-3">
                Available ESP32 Devices
              </h3>
              <p className="text-gray-600 font-medium">
                Select a device to begin your smart control experience
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
              {availableDevices.map((device, index) => (
                <motion.div
                  key={device.id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                  whileHover={{ 
                    scale: 1.03, 
                    y: -5,
                    transition: { type: "spring", stiffness: 400, damping: 25 }
                  }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => connectDevice(device)}
                  className="group cursor-pointer relative overflow-hidden bg-gradient-to-br from-indigo-500 via-blue-600 to-cyan-500 rounded-2xl p-6 shadow-2xl hover:shadow-3xl transition-all duration-500"
                >
                  {/* Animated background shine */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  
                  <div className="relative z-10 flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-lg">
                      <svg className="w-8 h-8 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M4 6h16v2H4zm0 5h16v6H4zm2 2h12v2H6z" />
                      </svg>
                    </div>
                    <div className="flex-1 text-left">
                      <h4 className="text-white font-bold text-lg mb-2 group-hover:translate-x-1 transition-transform duration-300">
                        {device.name}
                      </h4>
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse shadow-lg" />
                        <span className="text-white/90 font-medium text-sm">Ready to Connect</span>
                      </div>
                    </div>
                    <motion.div 
                      className="text-white/80"
                      whileHover={{ scale: 1.2, rotate: 90 }}
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {connectedDevice && (
        <>
          {/* Enhanced Control Header */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-12 flex flex-col items-center gap-6"
          >
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={disconnectDevice}
                className="relative overflow-hidden px-8 py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 font-bold text-lg group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                <span className="relative z-10 flex items-center gap-2">
                  Disconnect {connectedDevice.name}
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </span>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleGlobalPower}
                className={`px-12 py-4 rounded-2xl text-lg font-bold transition-all duration-300 shadow-2xl hover:shadow-3xl relative overflow-hidden group
                  ${connectedDevice.globalPower 
                    ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white" 
                    : "bg-gradient-to-r from-rose-500 to-pink-600 text-white"}`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                <span className="relative z-10">
                  {connectedDevice.globalPower ? "🔄 Turn OFF All Fans" : "⚡ Turn ON All Fans"}
                </span>
              </motion.button>
            </div>
          </motion.div>

          {/* Enhanced Fan Controls */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col lg:flex-row gap-8 w-full max-w-7xl justify-center px-6 pb-12"
          >
            {connectedDevice.fans.map((fan, index) => (
              <motion.div 
                key={fan.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-3xl p-8 shadow-2xl hover:shadow-3xl flex-1 flex flex-col items-center gap-6 transition-all duration-500 relative overflow-hidden"
              >
                {/* Background gradient */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-cyan-500" />
                
                <h3 className="font-black text-2xl bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
                  Fan {fan.id}
                </h3>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleFanPower(index)}
                  className={`px-8 py-4 rounded-xl font-bold text-white text-lg shadow-lg hover:shadow-xl transition-all duration-300 w-full max-w-xs
                    ${fan.power 
                      ? "bg-gradient-to-r from-emerald-500 to-green-600 shadow-emerald-500/25" 
                      : "bg-gradient-to-r from-rose-500 to-pink-600 shadow-rose-500/25"}`}
                >
                  {fan.power ? "🟢 POWER ON" : "🔴 POWER OFF"}
                </motion.button>

                <div className="w-full space-y-4">
                  <label className="text-gray-700 font-bold text-lg block text-center">
                    Speed: <span className="text-blue-600">{fan.speed}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={fan.speed}
                    onChange={(e) => handleSpeedChange(index, Number(e.target.value))}
                    className="w-full h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full appearance-none cursor-pointer shadow-inner"
                  />
                  <div className="flex justify-between text-xs text-gray-500 font-medium px-2">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => activateBoost(index)}
                  className="px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 w-full max-w-xs group"
                >
                  <span className="flex items-center justify-center gap-2">
                    🚀 Boost {fan.boostTime} min
                    <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </motion.button>
              </motion.div>
            ))}
          </motion.div>

          {/* Enhanced Usage Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-7xl px-6 mt-12 mb-20"
          >
            <div className="bg-gradient-to-br from-white/80 via-white/60 to-white/40 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/30">
              <div className="text-center mb-10">
                <h3 className="text-3xl font-black bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent mb-3">
                  Usage Analytics
                </h3>
                <p className="text-gray-600 font-medium text-lg">
                  Real-time fan usage patterns and energy consumption
                </p>
              </div>
              
               <ResponsiveContainer width="100%" height={450}>
                <BarChart data={finalChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 600 }}
                    padding={{ left: 10, right: 10 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12, fontWeight: 600 }}
                    width={50}
                    label={{
                      value: "Hours",
                      angle: -90,
                      position: "insideLeft",
                      fill: "#6b7280",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                    domain={[0, "auto"]}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    formatter={(value) => [`${Number(value).toFixed(2)} h`, "USAGE HOURS"]}
                    labelFormatter={(label) => `Date: ${label}`}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #e5e7eb",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Legend formatter={() => "USAGE HOURS"} wrapperStyle={{ paddingTop: 12 }} />
                  <Bar dataKey="usageHours" name="USAGE HOURS" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>

            </div>
          </motion.div>
        </>
      )}

      <Footer />

      <style jsx>{`
        input[type='range'] {
          -webkit-appearance: none;
          appearance: none;
          height: 12px;
          border-radius: 10px;
          background: linear-gradient(90deg, #e5e7eb 0%, #d1d5db 100%);
          outline: none;
          box-shadow: inset 2px 2px 4px rgba(0,0,0,0.1), inset -2px -2px 4px rgba(255,255,255,0.8);
        }
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 24px;
          width: 24px;
          background: linear-gradient(135deg, #0ea5e9, #06b6d4);
          border-radius: 50%;
          border: 3px solid white;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4), 0 0 0 1px rgba(14, 165, 233, 0.1);
          transition: all 0.2s ease;
        }
        input[type='range']::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(14, 165, 233, 0.6), 0 0 0 1px rgba(14, 165, 233, 0.2);
        }
        input[type='range']::-moz-range-thumb {
          height: 24px;
          width: 24px;
          background: linear-gradient(135deg, #0ea5e9, #06b6d4);
          border-radius: 50%;
          border: 3px solid white;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4), 0 0 0 1px rgba(14, 165, 233, 0.1);
          transition: all 0.2s ease;
        }
        input[type='range']::-moz-range-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(14, 165, 233, 0.6), 0 0 0 1px rgba(14, 165, 233, 0.2);
        }
        input[type='range']::-webkit-slider-track {
          background: transparent;
          border: none;
        }
        input[type='range']::-moz-range-track {
          background: transparent;
          border: none;
        }
      `}</style>
    </div>
  );
}