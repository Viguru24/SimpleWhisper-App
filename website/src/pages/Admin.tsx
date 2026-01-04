import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Settings,
    MessageSquarePlus,
    Activity,
    Users,
    Shield,
    Terminal,
    Sparkles,
    Bell,
    Search,
    Power,
    ArrowUpRight,
    Mic,
    MoreHorizontal
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');

    const stats = [
        { label: 'Total Transcriptions', value: '1,248,902', icon: Activity, color: '#3b82f6', trend: '+12.4%' },
        { label: 'Active Devices', value: '842', icon: Users, color: '#10b981', trend: '+5.2%' },
        { label: 'Words Processed', value: '45.8M', icon: MessageSquarePlus, color: '#8b5cf6', trend: '+18.1%' },
        { label: 'Server Up-time', value: '99.98%', icon: Shield, color: '#f59e0b', trend: 'STABLE' },
    ];

    const SidebarItem = ({ id, label, icon: Icon }: any) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`sidebar-btn ${activeTab === id ? 'active' : ''}`}
        >
            <Icon size={18} />
            <span>{label}</span>
        </button>
    );

    return (
        <div className="admin-page">
            <Navbar />

            <div className="admin-layout">
                <aside className="admin-sidebar">
                    <div className="sidebar-menu">
                        <SidebarItem id="overview" label="Ecosystem Overview" icon={LayoutDashboard} />
                        <SidebarItem id="clients" label="Connected Apps" icon={Users} />
                        <SidebarItem id="app-settings" label="Global Config" icon={Settings} />
                        <SidebarItem id="vocabulary" label="Master Vocabulary" icon={MessageSquarePlus} />
                        <SidebarItem id="security" label="System Security" icon={Shield} />
                    </div>

                    <div className="sidebar-footer">
                        <button className="logout-btn">
                            <Power size={18} />
                            <span>Exit Admin</span>
                        </button>
                    </div>
                </aside>

                <main className="admin-main">
                    <header className="admin-header">
                        <div className="header-title">
                            <p>Command Center</p>
                            <h1>SimpleWhisper Dashboard</h1>
                        </div>

                        <div className="header-actions">
                            <div className="search-bar glass-panel" style={{ padding: '8px 16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <Search size={16} color="var(--text-muted)" />
                                <input type="text" placeholder="Search ecosystem..." style={{ background: 'none', border: 'none', color: 'white', outline: 'none', fontSize: '14px' }} />
                            </div>
                            <button className="btn-glass" style={{ width: '40px', height: '40px', padding: 0, borderRadius: '12px' }}>
                                <Bell size={18} />
                            </button>
                        </div>
                    </header>

                    <AnimatePresence mode="wait">
                        {activeTab === 'overview' && (
                            <motion.div
                                key="overview"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                <div className="stats-grid">
                                    {stats.map((stat, i) => (
                                        <div key={i} className="stat-card">
                                            <div className="stat-header">
                                                <div className="stat-icon" style={{ background: `${stat.color}15`, color: stat.color }}>
                                                    <stat.icon size={24} />
                                                </div>
                                                <span className="stat-trend" style={{ color: stat.trend.includes('+') ? '#10b981' : '#94a3b8', background: stat.trend.includes('+') ? 'rgba(16,185,129,0.1)' : 'rgba(148,163,184,0.1)' }}>
                                                    {stat.trend}
                                                </span>
                                            </div>
                                            <span className="stat-label">{stat.label}</span>
                                            <div className="stat-value">{stat.value}</div>
                                        </div>
                                    ))}
                                </div>

                                <div className="ecosystem-grid">
                                    <div className="panel chart-panel">
                                        <div className="panel-header">
                                            <h3>Global Transcription Volume</h3>
                                            <select style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white', padding: '6px 12px', borderRadius: '8px' }}>
                                                <option>Last 7 Days</option>
                                                <option>Last 30 Days</option>
                                            </select>
                                        </div>
                                        <div className="chart-mock">
                                            {[45, 67, 43, 89, 56, 78, 92, 45, 67, 43, 89, 56, 78, 92].map((h, i) => (
                                                <div key={i} className="chart-bar" style={{ height: `${h}%`, opacity: 0.3 + (h / 100) }} />
                                            ))}
                                        </div>
                                    </div>

                                    <div className="panel device-panel">
                                        <h3 style={{ marginBottom: '24px' }}>Market Share</h3>
                                        <div className="device-list">
                                            <DeviceRow label="Windows 11" percentage={78} color="#3b82f6" />
                                            <DeviceRow label="Windows 10" percentage={12} color="#8b5cf6" />
                                            <DeviceRow label="MacOS" percentage={7} color="#ec4899" />
                                            <DeviceRow label="Other" percentage={3} color="#64748b" />
                                        </div>

                                        <div className="status-widget" style={{ marginTop: '40px', background: 'rgba(16, 185, 129, 0.05)', padding: '20px', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                                <div className="badge-dot animate-pulse-slow" style={{ background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
                                                <span style={{ fontWeight: 700, fontSize: '13px', color: '#10b981' }}>SYSTEM OPERATIONAL</span>
                                            </div>
                                            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>All global Groq endpoints are currently responding within normal latency thresholds (120ms avg).</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'app-settings' && (
                            <motion.div
                                key="settings"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="settings-container"
                            >
                                <h1 style={{ marginBottom: '32px' }}>Network-wide Configuration</h1>

                                <div className="config-card">
                                    <div className="config-group-title">Input & Control</div>
                                    <ConfigItem label="Default Primary Hotkey" value="#" />
                                    <ConfigItem label="PTT Delay Threshold" value="450ms" />
                                    <ConfigToggle label="Allow Direct Audio Streaming" active={true} />
                                </div>

                                <div className="config-card">
                                    <div className="config-group-title">Intelligence & AI</div>
                                    <ConfigItem label="Preferred AI Model" value="llama-3.3-70b-versatile" />
                                    <ConfigItem label="Context Limit" value="8,192 Tokens" />
                                    <ConfigToggle label="Enable Context Windowing" active={true} />
                                </div>

                                <div style={{ display: 'flex', gap: '16px', marginTop: '40px' }}>
                                    <button className="btn-primary">Propagate Changes</button>
                                    <button className="btn-glass">Reset Defaults</button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
            </div>
            <Footer />
        </div>
    );
};

const DeviceRow = ({ label, percentage, color }: any) => (
    <div className="device-item">
        <div className="device-info">
            <span>{label}</span>
            <span style={{ color }}>{percentage}%</span>
        </div>
        <div className="progress-track">
            <motion.div
                className="progress-bar"
                style={{ background: color }}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
            />
        </div>
    </div>
);

const ConfigItem = ({ label, value }: any) => (
    <div className="config-item">
        <span className="item-label">{label}</span>
        <div className="item-control">
            <span className="value-pill">{value}</span>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><MoreHorizontal size={18} /></button>
        </div>
    </div>
);

const ConfigToggle = ({ label, active }: { label: string, active: boolean }) => {
    const [isOn, setIsOn] = useState(active);
    return (
        <div className="config-item">
            <span className="item-label">{label}</span>
            <div className={`toggle-switch ${isOn ? 'active' : ''}`} onClick={() => setIsOn(!isOn)}>
                <div className="toggle-knob" />
            </div>
        </div>
    );
};

export default AdminDashboard;
