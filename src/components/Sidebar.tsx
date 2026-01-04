import { LayoutDashboard, Mic, Settings as SettingsIcon, MessageSquarePlus } from 'lucide-react';

interface Props {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: Props) {
    const menuItems = [
        { id: 'general', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'vocabulary', label: 'Vocabulary', icon: MessageSquarePlus },
        { id: 'microphone', label: 'Microphone', icon: Mic },
        { id: 'preferences', label: 'Preferences', icon: SettingsIcon },
    ];

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <Mic className="logo-icon" />
                <span>SimpleWhisper</span>
            </div>

            <div className="sidebar-menu">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(item.id)}
                    >
                        <item.icon size={20} />
                        <span>{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
