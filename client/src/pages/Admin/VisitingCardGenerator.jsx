// src/pages/admin/VisitingCardGenerator.jsx
import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import { company } from "../../data/company";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faRotateRight,
  faUserPen,
  faQrcode,
  faImage,
  faIdCard,
  faPhone,
  faEnvelope,
  faGlobe,
} from "@fortawesome/free-solid-svg-icons";

// Adjust path if needed
import companyLogo from "../../assets/images/sndlogo.png";

const VisitingCardGenerator = () => {
  const [form, setForm] = useState({
    fullName: "S & D SOLUTIONS (PVT) LTD",
    designation: "Building Reliable Solutions for Tomorrow",
    employeeId: "SDEMP-11870",
    phone: company.phone || "+94 71 597 4895",
    email: company.email || "info@sanddsolutions.lk",
    website: company.website || "www.sanddsolutions.lk",
    address:
      company.address ||
      "No.4/8, Horagahalandawatta, Batagolla, Yakkala 11870, Sri Lanka",
    qrData: "https://sanddsolutions.lk",
  });

  const [logoPreview, setLogoPreview] = useState(companyLogo);
  const [qrPreview, setQrPreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const cardRef = useRef(null);

  // Generate QR
  useEffect(() => {
    if (!form.qrData) {
      setQrPreview(null);
      return;
    }
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
      form.qrData,
    )}&color=0d3c61&bgcolor=ffffff&margin=8`;
    setQrPreview(qrUrl);
  }, [form.qrData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setLogoPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setForm({
      fullName: "S & D SOLUTIONS (PVT) LTD",
      designation: "Building Reliable Solutions for Tomorrow",
      employeeId: "SDEMP-11870",
      phone: company.phone || "+94 71 597 4895",
      email: company.email || "info@sanddsolutions.lk",
      website: company.website || "www.sanddsolutions.lk",
      address:
        company.address ||
        "No.4/8, Horagahalandawatta, Batagolla, Yakkala 11870, Sri Lanka",
      qrData: "https://sanddsolutions.lk",
    });
    setLogoPreview(companyLogo);
  };

  // ---------- FIXED DOWNLOAD (handles oklch) ----------
  const downloadCard = async () => {
    if (!cardRef.current) return;

    setIsGenerating(true);

    try {
      const html2canvas = (await import("html2canvas-pro")).default;

      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        // Keep html2canvas from walking parent oklch styles
        onclone: (clonedDoc, element) => {
          // Force the card root to known-safe colors
          element.style.setProperty("color", "#0d3c61", "important");
          element.style.setProperty("background-color", "#ffffff", "important");
          element.style.setProperty("border-color", "#e5e7eb", "important");

          // Force every descendant to drop oklch-based color utilities
          element.querySelectorAll("*").forEach((node) => {
            if (!(node instanceof HTMLElement)) return;

            // Strip Tailwind color classes that resolve to oklch
            if (node.className && typeof node.className === "string") {
              node.className = node.className
                .split(/\s+/)
                .filter(
                  (c) =>
                    !/^(text|bg|border|ring|fill|stroke|from|to|via)-/.test(c),
                )
                .join(" ");
            }

            // Ensure FA / SVG icons keep a hex color
            if (node.tagName === "svg" || node.closest("svg")) {
              node.style.setProperty("color", "#67d200", "important");
              node.style.setProperty("fill", "currentColor", "important");
            }
          });
        },
      });

      const link = document.createElement("a");
      const safeName = (form.fullName || "Employee")
        .trim()
        .replace(/\s+/g, "_");
      link.download = `SD_Solutions_Card_${safeName}_${form.employeeId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      Swal.fire({
        icon: "success",
        title: "Downloaded!",
        text: "Visiting card saved as high-resolution PNG.",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Download Failed",
        text: err.message || "Could not generate the image. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-[1400px] mx-auto">
      {/* Header */}
      <h1 className="text-4xl font-bold mb-10 text-gray-900">
        Visiting Card Maker
      </h1>

      {/* Layout */}
      <div className="flex flex-col xl:flex-row gap-8 items-start">
        {/* ===== FORM ===== */}
        <div className="w-full xl:w-[420px] xl:flex-shrink-0 bg-white rounded-2xl shadow-lg border border-gray-100 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
            <FontAwesomeIcon icon={faUserPen} className="text-green-600" />
            Employee Credentials
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID
                </label>
                <input
                  type="text"
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FontAwesomeIcon icon={faQrcode} className="text-green-600" />
                QR Code Content
              </label>
              <input
                type="text"
                name="qrData"
                value={form.qrData}
                onChange={handleChange}
                placeholder="https://sanddsolutions.lk/employee/123"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FontAwesomeIcon icon={faImage} className="text-green-600" />
                Company Logo (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-green-600 file:text-white file:font-medium hover:file:bg-green-700"
              />
            </div>

            <details className="border-t border-gray-100 pt-4">
              <summary className="font-semibold text-gray-800 cursor-pointer">
                Company Contact Details
              </summary>
              <div className="space-y-3 mt-3">
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="Website"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm"
                />
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Address"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>
            </details>

            <button
              type="button"
              onClick={resetForm}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium text-sm flex items-center justify-center gap-2"
            >
              <FontAwesomeIcon icon={faRotateRight} />
              Reset to Default
            </button>
          </div>
        </div>

        {/* ===== PREVIEW ===== */}
        <div className="w-full xl:flex-1 min-w-0">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
              Live Preview
            </span>
            <span className="text-xs text-gray-400">700 × 400 px</span>
          </div>

          <div className="w-full overflow-x-auto pb-4">
            <div className="inline-block min-w-[700px]">
              {/* CARD – uses only safe hex colors */}
              <div
                ref={cardRef}
                data-card="true"
                style={{
                  width: 700,
                  height: 400,
                  backgroundColor: "#ffffff",
                  color: "#0d3c61",
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: "12px",
                  border: "1px solid #e5e7eb",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{ display: "flex", height: "100%", padding: "32px" }}
                >
                  {/* Left */}
                  <div
                    style={{
                      width: "35%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      paddingRight: "20px",
                      borderRight: "1px solid #f3f4f6",
                    }}
                  >
                    <div>
                      <img
                        src={logoPreview}
                        alt="Logo"
                        style={{
                          height: 48,
                          maxWidth: 160,
                          objectFit: "contain",
                        }}
                        onError={(e) =>
                          (e.currentTarget.style.display = "none")
                        }
                      />
                      <p
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: "#6b7280",
                          marginTop: 12,
                        }}
                      >
                        ID:{" "}
                        <span style={{ color: "#0d3c61", fontWeight: 700 }}>
                          {form.employeeId || "—"}
                        </span>
                      </p>
                    </div>

                    <div
                      style={{
                        width: 114,
                        height: 114,
                        border: "1px solid #e5e7eb",
                        borderRadius: 8,
                        padding: 6,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "#fff",
                      }}
                    >
                      {qrPreview ? (
                        <img
                          src={qrPreview}
                          alt="QR"
                          crossOrigin="anonymous"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                          }}
                        />
                      ) : (
                        <span style={{ fontSize: 10, color: "#9ca3af" }}>
                          QR...
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right */}
                  <div
                    style={{
                      width: "65%",
                      paddingLeft: 32,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <h2
                        style={{
                          fontSize: 30,
                          fontWeight: 800,
                          color: "#0d3c61",
                          margin: 0,
                          lineHeight: 1.1,
                        }}
                      >
                        {form.fullName || "Employee Name"}
                      </h2>
                      <p
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: "#67d200",
                          marginTop: 6,
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                        }}
                      >
                        {form.designation || "Designation"}
                      </p>
                      <div
                        style={{
                          width: 48,
                          height: 4,
                          backgroundColor: "#0d3c61",
                          borderRadius: 999,
                          marginTop: 12,
                        }}
                      />
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        color: "#4b5563",
                        lineHeight: 1.5,
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 700,
                          color: "#0d3c61",
                          fontSize: 13,
                        }}
                      >
                        S & D SOLUTIONS (PVT) LTD.
                      </div>
                      <p
                        style={{
                          color: "#6b7280",
                          fontSize: 11,
                          margin: "4px 0",
                        }}
                      >
                        {form.address}
                      </p>
                      <div
                        style={{
                          marginTop: 6,
                          fontFamily: "monospace",
                          fontSize: 11,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            marginBottom: 2,
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faPhone}
                            style={{ color: "#67d200", width: 12 }}
                          />
                          <span>{form.phone}</span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            marginBottom: 2,
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faEnvelope}
                            style={{ color: "#67d200", width: 12 }}
                          />
                          <span>{form.email}</span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faGlobe}
                            style={{ color: "#67d200", width: 12 }}
                          />
                          <span>{form.website}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom bar */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    width: "55%",
                    height: 12,
                    display: "flex",
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: "100%",
                      backgroundColor: "#67d200",
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      height: "100%",
                      backgroundColor: "#0d3c61",
                    }}
                  />
                </div>

                <div
                  style={{
                    position: "absolute",
                    bottom: 16,
                    right: 24,
                    fontSize: 10,
                    fontStyle: "italic",
                    color: "#d1d5db",
                    fontWeight: 600,
                  }}
                >
                  {company.tagline ||
                    "Building Reliable Solutions for Tomorrow."}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 w-full max-w-[700px]">
            <button
              type="button"
              onClick={downloadCard}
              disabled={isGenerating}
              className={`w-full py-4 rounded-2xl font-bold text-base sm:text-lg flex items-center justify-center gap-3 transition shadow-lg ${
                isGenerating
                  ? "bg-gray-400 cursor-not-allowed text-white"
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
            >
              <FontAwesomeIcon icon={faDownload} />
              {isGenerating
                ? "Generating High-Res PNG..."
                : "Download Employee Visiting Card"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitingCardGenerator;
