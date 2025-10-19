"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface DashboardContextType {
  targetApplicationTab: string | null;
  setTargetApplicationTab: (tab: string | null) => void;
  targetCompanyJobsTab: string | null;
  setTargetCompanyJobsTab: (tab: string | null) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider = ({ children }: { children: ReactNode }) => {
  const [targetApplicationTab, setTargetApplicationTab] = useState<string | null>(null);
  const [targetCompanyJobsTab, setTargetCompanyJobsTab] = useState<string | null>(null);

  return (
    <DashboardContext.Provider value={{ targetApplicationTab, setTargetApplicationTab, targetCompanyJobsTab, setTargetCompanyJobsTab }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};