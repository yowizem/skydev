"use client";

import { useEffect } from "react";

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    residentId: string;
    idNumber: string;
    fullName: string;
  } | null;
}

export default function VerificationModal({
  isOpen,
  onClose,
  data,
}: VerificationModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !data) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="text-center">
          {/* Success Icon */}
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <svg
              className="h-6 w-6 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Registration Submitted Successfully!
          </h3>

          <div className="bg-gray-50 rounded-md p-4 mb-4 text-left">
            <div className="mb-2">
              <span className="font-medium text-gray-700">Name:</span>
              <span className="ml-2 text-gray-900">{data.fullName}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">
                Reference Number:
              </span>
              <span className="ml-2 text-gray-900 font-mono">
                {data.idNumber}
              </span>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
            <h4 className="font-semibold text-blue-800 mb-2">Next Steps:</h4>
            <ul className="text-blue-700 text-sm text-left space-y-1">
              <li>• Visit your barangay office within 3 business days</li>
              <li>
                • Bring valid ID or Supporting documents(bills, PSA, National
                ID, Passport, etc. )
              </li>
              <li>• Present your reference number to the staff</li>)
              <li>• Your account will be activated after verification</li>
            </ul>
          </div>

          <div className="text-sm text-gray-600 mb-4">
            You will receive an email notification once your account has been
            verified.
          </div>

          <button
            onClick={onClose}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Continue to Login
          </button>
        </div>
      </div>
    </div>
  );
}
