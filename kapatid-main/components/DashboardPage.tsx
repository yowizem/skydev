"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  ShieldCheck,
  AlertTriangle,
  Users,
  Calendar,
  HeartPulse,
  Bell,
  ArrowRight,
  Clock,
  CheckCircle,
  Package,
  Megaphone,
} from "lucide-react";

interface DashboardPageProps {
  user?: any;
  resident?: any;
  activeRequests?: any[];
  unreadNotifications?: number;
  announcements?: any[];
}

export default function DashboardPage({
  resident,
  activeRequests = [],
  unreadNotifications = 0,
  announcements = [],
}: DashboardPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  console.log("announcement: ", announcements);
  const quickActions = [
    {
      id: 1,
      name: "Clearance / Certificates",
      icon: <FileText className="w-8 h-8 text-blue-600" />,
      description: "Barangay Clearance, Residency, Indigency",
      route: "/inquiry",
      category: "Certificates",
    },
    {
      id: 2,
      name: "Community Tax (Cedula)",
      icon: <ShieldCheck className="w-8 h-8 text-green-600" />,
      description: "Community Tax Certificate",
      route: "/inquiry",
      category: "Certificates",
    },
    {
      id: 3,
      name: "Report Concern",
      icon: <AlertTriangle className="w-8 h-8 text-red-600" />,
      description: "File complaints or reports",
      route: "/inquiry",
      category: "Peace & Order",
    },
    {
      id: 4,
      name: "Health Services",
      icon: <HeartPulse className="w-8 h-8 text-purple-600" />,
      description: "Medical consultations & services",
      route: "/inquiry",
      category: "Social & Health Services",
    },
  ];

  const handleQuickAction = (route: string) => {
    setLoading(true);
    router.push(route);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Pending":
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case "Processing":
        return <Package className="w-4 h-4 text-blue-600" />;
      case "Ready":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Processing":
        return "bg-blue-100 text-blue-800";
      case "Ready":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getAnnouncementIcon = (type: string) => {
    switch (type) {
      case "event":
        return <Calendar className="w-6 h-6 text-orange-600" />;
      case "health":
        return <HeartPulse className="w-6 h-6 text-red-600" />;
      case "community":
        return <Users className="w-6 h-6 text-green-600" />;
      case "emergency":
        return <AlertTriangle className="w-6 h-6 text-red-600" />;
      default:
        return <Megaphone className="w-6 h-6 text-blue-600" />;
    }
  };

  const getAnnouncementColor = (type: string) => {
    switch (type) {
      case "event":
        return "bg-orange-100 text-orange-800";
      case "health":
        return "bg-red-100 text-red-800";
      case "community":
        return "bg-green-100 text-green-800";
      case "emergency":
        return "bg-red-100 text-red-800 border-l-4 border-red-500";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  return (
    <div className="min-h-screen  flex flex-col">
      <main className="px-4 pb-24 w-full max-w-5xl mx-auto flex-1 py-6">
        {/* Header with Greeting and Notifications */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {resident?.first_name || "Resident"}! 👋
            </h1>
            <p className="text-gray-600 mt-1">
              Your one-stop app for barangay services and community updates.
            </p>
            <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
              <span>Resident ID: {resident?.resident_unique_id}</span>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  resident?.verification_status === "Verified"
                    ? "bg-green-100 text-green-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {resident?.verification_status || "Pending"}
              </span>
            </div>
          </div>

          {/* Notifications Badge */}
          <button
            onClick={() => router.push("/notification")}
            className="relative p-3 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow"
          >
            <Bell className="w-6 h-6 text-gray-600" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadNotifications}
              </span>
            )}
          </button>
        </div>

        {/* Quick Request Shortcuts */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Quick Services
            </h2>
            <button
              onClick={() => router.push("/inquiry")}
              className="text-custom-primary hover:text-custom-secondary text-sm font-medium flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action.route)}
                disabled={loading}
                className="flex flex-col items-start bg-white rounded-2xl shadow-sm p-5 hover:shadow-md active:scale-95 transition-all border border-gray-200 text-left"
              >
                <div className="flex items-center gap-3 mb-3">
                  {action.icon}
                  <span className="text-sm font-medium text-gray-900">
                    {action.name}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{action.description}</p>
                <div className="mt-3 w-full">
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                    {action.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Active Requests */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              My Active Requests
            </h2>
            {activeRequests.length > 0 && (
              <button
                onClick={() => router.push("/inquiry")}
                className="text-custom-primary hover:text-custom-secondary  text-sm font-medium flex items-center gap-1 cursor-pointer"
              >
                View All <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {activeRequests.length > 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {activeRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-5 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(request.status)}
                      <div>
                        <p className="font-medium text-gray-900">
                          {request.services?.name || "Service"}
                        </p>
                        <p className="text-sm text-gray-600">
                          Requested on{" "}
                          {new Date(request.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                      {request.status === "Ready" && (
                        <button
                          onClick={() => router.push("/notification")}
                          className="px-3 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          View Details
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Request Details */}
                  {request.request_data && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs font-medium text-gray-700 mb-2">
                        Request Details:
                      </p>
                      <div className="space-y-1">
                        {Object.entries(request.request_data).map(
                          ([key, value]) => (
                            <p key={key} className="text-xs text-gray-600">
                              <span className="font-medium capitalize">
                                {key.replace("_", " ")}:
                              </span>{" "}
                              {String(value)}
                            </p>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-3">No active requests</p>
              <button
                onClick={() => router.push("/inquiry")}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Request a Service
              </button>
            </div>
          )}
        </section>

        {/* Announcements / Events */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Barangay Updates
            </h2>
            {announcements.length > 0 && (
              <button
                onClick={() => router.push("/announcements")} // Fixed this line
                className="text-custom-primary hover:text-custom-secondary text-sm font-medium flex items-center gap-1 cursor-pointer"
              >
                View All <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {announcements.length > 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`p-5 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors ${
                    announcement.isUrgent
                      ? "border-l-4 border-red-500 bg-red-50"
                      : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {getAnnouncementIcon(announcement.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-medium text-gray-900">
                          {announcement.title}
                        </p>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getAnnouncementColor(
                            announcement.type
                          )}`}
                        >
                          {announcement.type}
                        </span>
                        {announcement.isUrgent && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Urgent
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-2">
                        {announcement.date}
                      </p>
                      <p className="text-sm text-gray-700">
                        {announcement.details.length > 150
                          ? announcement.details.substring(0, 150) + "..."
                          : announcement.details}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
              <Megaphone className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-3">
                No announcements at the moment
              </p>
              <p className="text-sm text-gray-500">
                Check back later for updates from your barangay
              </p>
            </div>
          )}
        </section>

        {/* Emergency Contact */}
        <section>
          <div className="bg-red-600 rounded-2xl shadow-md p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg mb-1">Emergency Hotline</h2>
                <p className="text-orange-100 text-sm mb-3">
                  For urgent assistance
                </p>
                <p className="text-2xl font-bold">📞 911 / (02) 123-4567</p>
              </div>
              <div className="flex ">
                <a
                  href="tel:021234567"
                  className="bg-white text-red-500 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors font-medium text-nowrap"
                >
                  Call Barangay
                </a>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-orange-400">
              <p className="text-orange-100 text-sm">
                <strong>Barangay Hall Address:</strong> 123 Barangay Street,
                Your City
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
