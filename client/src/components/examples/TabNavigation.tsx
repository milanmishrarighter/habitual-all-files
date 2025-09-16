import { useState } from "react";
import TabNavigation from '../TabNavigation';

export default function TabNavigationExample() {
  const [activeTab, setActiveTab] = useState("entry");

  const tabs = [
    { id: "entry", label: "Entry", icon: "✍️" },
    { id: "data", label: "Data", icon: "📊" },
    { id: "fines", label: "Fines", icon: "⚠️" },
    { id: "settings", label: "Settings", icon: "⚙️" },
    { id: "charts", label: "Charts", icon: "📈" },
  ];

  return (
    <TabNavigation 
      tabs={tabs} 
      activeTab={activeTab} 
      onTabChange={(tabId) => {
        console.log(`Tab changed to: ${tabId}`);
        setActiveTab(tabId);
      }} 
    />
  );
}