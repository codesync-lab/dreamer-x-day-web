import React, { useEffect, useState } from "react";
import { db } from "@/app/firebase/firebase";
import { doc, getDoc } from "firebase/firestore";
import { CircularProgress } from "@mui/material";

type Package = {
  id: string;
  name: string;
  color: string;
};

type AnalyticsData = {
  activeUsers: number;
  currentlyLoggedInUsers: number;
  lastUpdated: number;
  totalUsers: number;
};

type AnalyticsProps = {
  packages: Package[];
};

const Analytics: React.FC<AnalyticsProps> = ({ packages }) => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        const docRef = doc(db, "analytics", "user_analytics");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setAnalyticsData(docSnap.data() as AnalyticsData);
        } else {
          setError("No analytics data found");
        }
      } catch (err) {
        setError("Failed to fetch analytics data");
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

if (loading) {
  return (
    <div className="flex justify-center items-center h-64 w-full"> {/* For component-only centering */}
      <CircularProgress size={40}  />
    </div>
  );
}
  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">App Analytics Dashboard</h2>
        <p className="text-lg text-gray-600">Comprehensive overview of user engagement and app performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow duration-300">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-100 mr-4">
              <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-3xl font-semibold text-gray-900">{analyticsData?.totalUsers ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow duration-300">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 mr-4">
              <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Active Users Today</p>
              <p className="text-3xl font-semibold text-gray-900">{analyticsData?.activeUsers ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow duration-300">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 mr-4">
              <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Currently Online</p>
              <p className="text-3xl font-semibold text-gray-900">{analyticsData?.currentlyLoggedInUsers ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Package Performance */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Package Performance</h3>
          <p className="mt-1 text-sm text-gray-500">Usage statistics for available packages</p>
        </div>
        <div className="px-6 py-4">
          <div className="space-y-5">
            {packages.map((pkg) => (
              <div key={pkg.id} className="flex items-center">
                <div className="flex-shrink-0 flex items-center">
                  <div
                    className="w-3 h-3 rounded-full mr-3"
                    style={{ backgroundColor: pkg.color }}
                  ></div>
                  <span className="text-sm font-medium text-gray-700 w-32 truncate">{pkg.name}</span>
                </div>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="h-2.5 rounded-full"
                      style={{ 
                        width: `${Math.floor(Math.random() * 100)}%`,
                        backgroundColor: pkg.color
                      }}
                    ></div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900 w-12 text-right">
                  {Math.floor(Math.random() * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Last Updated */}
      {analyticsData?.lastUpdated && (
        <div className="text-xs text-gray-500 text-right">
          Last updated: {new Date(analyticsData.lastUpdated).toLocaleString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      )}
    </div>
  );
};

export default Analytics;