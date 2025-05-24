import React, { useEffect, useState } from "react";
import { db } from "@/app/firebase/firebase";
import { doc, getDoc } from "firebase/firestore";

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
        // Assuming your collection is named "analytics" and document is "stats"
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
    return <div>Loading analytics...</div>;
  }

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-4">App Analytics</h2>
      <p className="text-gray-600 mb-6">View user engagement and app usage statistics</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-4xl font-bold text-orange-500 mb-2">
            {analyticsData?.totalUsers ?? 0}
          </div>
          <div className="text-gray-500">Total Users</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-4xl font-bold text-orange-500 mb-2">
            {analyticsData?.activeUsers ?? 0}
          </div>
          <div className="text-gray-500">Active Users Today</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-4xl font-bold text-orange-500 mb-2">
            {analyticsData?.currentlyLoggedInUsers ?? 0}
          </div>
          <div className="text-gray-500">Currently Logged In Users</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mt-6">
        <h3 className="font-bold text-lg mb-4">Package Performance</h3>
        <div className="space-y-4">
          {packages.map((pkg) => (
            <div key={pkg.id} className="flex items-center">
              <div
                className="w-4 h-4 rounded-full mr-2"
                style={{ backgroundColor: pkg.color }}
              ></div>
              <div className="w-32">{pkg.name}</div>
              <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500"
                  style={{ width: `${Math.floor(Math.random() * 100)}%` }}
                ></div>
              </div>
              <div className="ml-3 w-12 text-right">
                {Math.floor(Math.random() * 100)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {analyticsData?.lastUpdated && (
        <div className="text-sm text-gray-500 mt-4">
          Last updated: {new Date(analyticsData.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default Analytics;