"use client";

import { useState, useRef } from "react";
import { RefreshCw, Download } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import React from "react";
import Image from "next/image";
import { useResidentData } from "@/hooks/useResidentData";
import { UserData } from "@/types";

// --- Types ---

interface StaticImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}

interface PdfLayoutProps {
  userData: UserData;
  qrValue: string;
}

interface DigitalIDProps {
  residentId?: string; // Optional prop to specify which resident to show
}

// --- Data Structure ---
const userData: UserData = {
  idNumber: "1234-5678-9101 ",
  profilePic: "/profile-pic/resident-pic.png",
  lastName: "Dela Cruz",
  firstName: "Juan",
  middleName: "Martinez",
  birthDate: "January 01, 1990",
  address: "833 Sisa St, Brgy 526, Sampaloc, Manila City",
  gender: "Male",
  civilStatus: "Secret po",
  birthPlace: "Quezon City, Metro Manila",
  issueDate: "June 14, 2019",
  bloodType: "O",
  nationality: "Filipino",
};

const StaticImage: React.FC<StaticImageProps> = ({
  src,
  alt,
  width,
  height,
  className,
}) => (
  <Image
    src={src}
    alt={alt}
    width={width}
    height={height}
    className={className}
    onError={(e) => {
      const target = e.target as HTMLImageElement;
      target.onerror = null;
      target.src = `https://placehold.co/${width}x${height}/E0E0E0/555555?text=Logo`;
    }}
  />
);

// -------------------------------------------------------------
// I. PDF Layout Component
// -------------------------------------------------------------
const PdfLayout = React.forwardRef<HTMLDivElement, PdfLayoutProps>(
  ({ userData, qrValue }, ref) => (
    <div ref={ref} className="p-2 bg-white" style={{ width: "350px" }}>
      {/* FRONT SIDE */}
      <div className="w-full bg-[#ebebeb] h-[220px] border border-black/25 rounded-lg shadow-md p-5 flex flex-col justify-between text-[12px] mb-4">
        <div className="flex justify-between items-center mb-3">
          <StaticImage
            src="/barangay-logo/barangay-logo.png"
            alt="Logo"
            width={60}
            height={60}
          />
          <div className="text-center">
            <p className="font-bold text-[10px]">Republic of the Philippines</p>
            <p className="text-[10px] ">Province of Bataan</p>
            <p className="text-[10px]">Barangay Power Rangers</p>
            <p className="text-[10px] font-bold mt-1">
              BARANGAY IDENTIFICATION CARD
            </p>
          </div>
          <StaticImage
            src="/barangay-logo/balanga-logo.png"
            alt="Logo"
            width={60}
            height={60}
          />
        </div>

        <div className="flex gap-4 items-start">
          <div className="flex flex-col items-center">
            <StaticImage
              src={userData.profilePic}
              alt="Profile"
              width={90}
              height={90}
              className=" border"
            />
            <p className="mt-2 text-[10px] font-bold tracking-wide text-nowrap">
              {userData.idNumber}
            </p>
          </div>

          <div className="flex flex-col gap-1 text-[10px] leading-tight max-w-52">
            <p>
              <span className="font-semibold">Last Name:</span>{" "}
              {userData.lastName}
            </p>
            <p>
              <span className="font-semibold">Given Names:</span>{" "}
              {userData.firstName}
            </p>
            <p>
              <span className="font-semibold">Middle Name:</span>{" "}
              {userData.middleName}
            </p>
            <p>
              <span className="font-semibold">Birthdate:</span>{" "}
              {userData.birthDate}
            </p>
            <p>
              <span className="font-semibold">Address:</span> {userData.address}
            </p>
            <p>
              <span className="font-semibold">Nationality:</span>{" "}
              {userData.nationality}
            </p>
          </div>
        </div>
      </div>

      {/* BACK SIDE */}
      <div className="w-full bg-[#ebebeb] h-[220px]  border border-black/25 rounded-lg shadow-md p-5 flex flex-col justify-between text-[12px]">
        <div className="flex justify-between">
          <div className="flex flex-col gap-1 text-[11px] leading-tight">
            <p>
              <span className="font-semibold">Date Issued:</span>{" "}
              {userData.issueDate}
            </p>
            <p>
              <span className="font-semibold">Sex:</span> {userData.gender}
            </p>
            <p>
              <span className="font-semibold">Blood Type:</span>{" "}
              {userData.bloodType}
            </p>
            <p>
              <span className="font-semibold">Civil Status:</span>{" "}
              {userData.civilStatus}
            </p>
            <p>
              <span className="font-semibold">Place of Birth:</span>{" "}
              {userData.birthPlace}
            </p>
          </div>

          <div className="flex items-center justify-center">
            <QRCodeCanvas value={qrValue} size={120} />
          </div>
        </div>

        {/* Signature Strip */}
        <div className="mt-3 text-center text-[10px] italic text-gray-600 border-t pt-1">
          Barangay Captain Signature / resident&apos;s signature (un prugriss)
        </div>
      </div>
    </div>
  )
);
PdfLayout.displayName = "PdfLayout";

// -------------------------------------------------------------
// II. Main DigitalID Component
// -------------------------------------------------------------
export default function DigitalID({ residentId }: DigitalIDProps) {
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const pdfContentRef = useRef<HTMLDivElement>(null);

  // Use the hook to fetch resident data
  const { userData, loading, error } = useResidentData(residentId);

  // Generate QR value only when userData is available
  const qrValue = userData ? JSON.stringify(userData, null, 2) : "";

  const handleDownloadPDF = async (): Promise<void> => {
    if (!userData || !pdfContentRef.current) return;

    try {
      const canvas = await html2canvas(pdfContentRef.current, {
        scale: 3,
        backgroundColor: "white",
      });

      const imgData = canvas.toDataURL("image/jpeg", 1.0);

      const targetWidth = 90;
      const aspectRatio = canvas.height / canvas.width;
      const targetHeight = targetWidth * aspectRatio;

      const pdf = new jsPDF("p", "mm", [targetWidth + 5, targetHeight + 5]);
      const xPos = 2.5;
      const yPos = 2.5;

      pdf.addImage(imgData, "JPEG", xPos, yPos, targetWidth, targetHeight);
      pdf.save(`Barangay_ID_${userData.lastName.replace(/\s/g, "_")}.pdf`);
    } catch (error) {
      console.error("PDF Download Error:", error);
      console.log(
        "An error occurred during PDF generation. Check the console for details."
      );
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center px-4 pt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="mt-4 text-gray-600">Loading your ID...</p>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center px-4 pt-20">
        <div className="text-red-500 text-center">
          <p className="text-lg font-semibold">Error loading ID</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      </div>
    );
  }

  // Show message if no user data
  if (!userData) {
    return (
      <div className="flex flex-col items-center justify-center px-4 pt-20">
        <p className="text-gray-600">No resident data found.</p>
      </div>
    );
  }

  return (
    <div className=" flex flex-col items-center justify-center px-4 pt-20">
      <h1 className="text-xl font-bold mb-6">My Digital Barangay ID</h1>

      {/* ID Card - Browser View (Flippable) */}
      <div
        id="id-card-live"
        className="relative w-[350px] h-[220px] [perspective:1000px] cursor-pointer "
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div
          className={`absolute inset-0 w-full h-full transition-transform duration-700 [transform-style:preserve-3d] ${
            isFlipped ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          {/* FRONT */}
          <div className="absolute inset-0 bg-[#ebebeb] border border-black/25 rounded-lg shadow-md p-5 flex flex-col justify-between [backface-visibility:hidden] text-[12px] ">
            <div className="flex justify-between items-center mb-3 -mt-2">
              <StaticImage
                src="/barangay-logo/barangay-logo.png"
                alt="Logo"
                width={60}
                height={60}
              />
              <div className="text-center">
                <p className="font-bold text-[10px]">
                  Republic of the Philippines
                </p>
                <p className="text-[10px] ">Province of Bataan</p>
                <p className="text-[10px]">Barangay Power Rangers</p>
                <p className="text-[10px] font-bold mt-1">
                  BARANGAY IDENTIFICATION CARD
                </p>
              </div>
              <StaticImage
                src="/barangay-logo/balanga-logo.png"
                alt="Logo"
                width={60}
                height={60}
              />
            </div>
            <div className="flex gap-4 items-start ">
              <div className="flex flex-col items-center ">
                <StaticImage
                  src={userData.profilePic}
                  alt="Profile"
                  width={90}
                  height={90}
                  className=" border"
                />
                <p className="mt-2 text-[10px] font-bold tracking-wide">
                  {userData.idNumber}
                </p>
              </div>
              <div className="flex flex-col gap-1 text-[10px] leading-tight max-w-52">
                <p>
                  <span className="font-semibold">Last Name:</span>{" "}
                  {userData.lastName}
                </p>
                <p>
                  <span className="font-semibold">Given Names:</span>{" "}
                  {userData.firstName}
                </p>
                <p>
                  <span className="font-semibold">Middle Name:</span>{" "}
                  {userData.middleName}
                </p>
                <p>
                  <span className="font-semibold">Birthdate:</span>{" "}
                  {userData.birthDate}
                </p>
                <p>
                  <span className="font-semibold">Address:</span>{" "}
                  {userData.address}
                </p>
                <p>
                  <span className="font-semibold">Nationality:</span>{" "}
                  {userData.nationality}
                </p>
              </div>
            </div>
          </div>

          {/* BACK */}
          <div className="absolute inset-0 bg-[#ebebeb] border border-black/25 rounded-lg shadow-md p-5 flex flex-col justify-between [transform:rotateY(180deg)] [backface-visibility:hidden] text-[12px]">
            <div className="flex justify-between">
              <div className="flex flex-col gap-1 text-[11px] leading-tight">
                <p>
                  <span className="font-semibold">Date Issued:</span>{" "}
                  {userData.issueDate}
                </p>
                <p>
                  <span className="font-semibold">Sex:</span> {userData.gender}
                </p>
                <p>
                  <span className="font-semibold">Blood Type:</span>{" "}
                  {userData.bloodType}
                </p>
                <p>
                  <span className="font-semibold">Civil Status:</span>{" "}
                  {userData.civilStatus}
                </p>
                <p>
                  <span className="font-semibold">Place of Birth:</span>{" "}
                  {userData.birthPlace}
                </p>
              </div>
              <div className="flex items-center justify-center">
                <QRCodeCanvas value={qrValue} size={120} />
              </div>
            </div>
            {/* <div className="mt-3 text-center text-[10px] italic text-gray-600 border-t pt-1">
              Barangay Captain Signature / resident's signature (un prugriss)
            </div> */}
          </div>
        </div>
      </div>

      {/* Controls - Flip and Download Button */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
        >
          <RefreshCw className="w-5 h-5" />
          Flip
        </button>
        <button
          onClick={handleDownloadPDF}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Download className="w-5 h-5" />
          Download PDF
        </button>
      </div>

      {/* PDF Layout Component (Hidden from view) */}
      <div className="absolute left-[-9999px] top-[-9999px]">
        <PdfLayout ref={pdfContentRef} userData={userData} qrValue={qrValue} />
      </div>
    </div>
  );
}
