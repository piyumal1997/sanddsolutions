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
} from "@fortawesome/free-solid-svg-icons";

// Import your company logo from assets
import companyLogo from "../../assets/images/sndlogo.png"; // ← adjust path if needed

const VisitingCardGenerator = () => {
  const [form, setForm] = useState({
    fullName: "Kasun Perera",
    designation: "Senior Software Engineer",
    employeeId: "SDEMP-10042",
    phone: company.phone || "+94 71 597 4895",
    email: company.email || "info@sanddsolutions.lk",
    website: company.website || "www.sanddsolutions.lk",
    address: company.address || "Yakkala, Western Province, Sri Lanka",
    qrData: "https://sanddsolutions.lk/", // default QR content
  });

  const [logoPreview, setLogoPreview] = useState(companyLogo);
  const [qrPreview, setQrPreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const cardRef = useRef(null);
  const qrCanvasRef = useRef(null);

  // Generate QR code using qr-code-styling (loaded via script or install package)
  // For simplicity we use a free public QR API here (you can replace with qr-code-styling later)
  useEffect(() => {
    if (!form.qrData) return;

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
      form.qrData
    )}&color=0d3c61&bgcolor=ffffff&margin=8`;

    setQrPreview(qrUrl);
  }, [form.qrData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setLogoPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setForm({
      fullName: "Kasun Perera",
      designation: "Senior Software Engineer",
      employeeId: "SDEMP-10042",
      phone: company.phone,
      email: company.email,
      website: company.website,
      address: company.address,
      qrData: "https://sanddsolutions.lk/employee/1",
    });
    setLogoPreview(companyLogo);
  };

  const downloadCard = async () => {
    if (!cardRef.current) return;

    setIsGenerating(true);

    try {
      // Dynamically import html2canvas
      const html2canvas = (await import("html2canvas")).default;

      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const link = document.createElement("a");
      const safeName = form.fullName.trim().replace(/\s+/g, "_") || "Employee";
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
      Swal.fire("Error", "Failed to generate image. Please try again.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <FontAwesomeIcon icon={faUserPen} className="text-green-600" />
          Employee Visiting Card Generator
        </h1>
        <p className="text-gray-500 mt-1">
          Create professional visiting cards with embedded QR code for your team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ==================== FORM ==================== */}
        <div className="lg:col-span-5 bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2 border-b pb-3">
            <FontAwesomeIcon icon={faUserPen} className="text-green-600" />
            Employee Credentials
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                <input
                  type="text"
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
                <input
                  type="text"
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
            </div>

            {/* QR Content */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FontAwesomeIcon icon={faQrcode} className="text-green-600" />
                QR Code Content (URL / Text)
              </label>
              <input
                type="text"
                name="qrData"
                value={form.qrData}
                onChange={handleChange}
                placeholder="https://sanddsolutions.lk/employee/123"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                Usually the employee profile page URL so scanning shows their details.
              </p>
            </div>

            {/* Logo Upload */}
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

            {/* Company Contact (editable) */}
            <details className="border-t pt-4">
              <summary className="font-semibold text-gray-800 cursor-pointer flex items-center gap-2">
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
              onClick={resetForm}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium text-sm transition flex items-center justify-center gap-2"
            >
              <FontAwesomeIcon icon={faRotateRight} />
              Reset to Default
            </button>
          </div>
        </div>

        {/* ==================== PREVIEW ==================== */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full flex justify-between items-center mb-4">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
              Live Preview
            </span>
            <span className="text-xs text-gray-400">700 × 400 px · Print Ready</span>
          </div>

          {/* The actual card */}
          <div
            ref={cardRef}
            className="bg-white rounded-xl shadow-2xl border border-gray-200 relative overflow-hidden select-none"
            style={{ width: 700, height: 400 }}
          >
            <div className="flex h-full p-8">
              {/* Left Column */}
              <div className="w-[35%] flex flex-col justify-between pr-5 border-r border-gray-100">
                <div>
                  <div className="flex items-center gap-2">
                    <img
                      src={logoPreview}
                      alt="Logo"
                      className="h-12 object-contain"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-gray-500 mt-3 tracking-wide">
                    ID: <span className="text-[#0d3c61] font-bold">{form.employeeId}</span>
                  </p>
                </div>

                <div className="bg-white p-1.5 border border-gray-200 rounded-lg shadow-sm w-[114px] h-[114px] flex items-center justify-center">
                  {qrPreview ? (
                    <img
                      src={qrPreview}
                      alt="QR Code"
                      className="w-full h-full object-contain"
                      crossOrigin="anonymous"
                    />
                  ) : (
                    <span className="text-[10px] text-gray-400">QR Loading...</span>
                  )}
                </div>
              </div>

              {/* Right Column */}
              <div className="w-[65%] pl-8 flex flex-col justify-between py-1">
                <div>
                  <h2 className="text-3xl font-extrabold text-[#0d3c61] tracking-tight leading-none">
                    {form.fullName || "Employee Name"}
                  </h2>
                  <p className="text-md font-semibold text-[#67d200] mt-1.5 tracking-wide uppercase">
                    {form.designation || "Designation"}
                  </p>
                  <div className="w-12 h-1 bg-[#0d3c61] mt-3 rounded-full"></div>
                </div>

                <div className="text-[12px] leading-relaxed text-gray-600 space-y-1">
                  <div className="font-bold text-[#0d3c61] text-[13px]">
                    S & D SOLUTIONS (PVT) LTD.
                  </div>
                  <p className="text-gray-500 text-[11px] max-w-[90%]">{form.address}</p>
                  <div className="pt-1 space-y-0.5 text-[11px] font-mono text-gray-700">
                    <div>
                      <i className="fa-solid fa-phone w-4 text-[#67d200]"></i> {form.phone}
                    </div>
                    <div>
                      <i className="fa-solid fa-envelope w-4 text-[#67d200]"></i> {form.email}
                    </div>
                    <div>
                      <i className="fa-solid fa-globe w-4 text-[#67d200]"></i> {form.website}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom accent bar */}
            <div className="absolute bottom-0 right-0 w-[55%] h-3 bg-[#0d3c61] flex">
              <div className="w-12 h-full bg-[#67d200]"></div>
              <div className="flex-grow h-full bg-[#0d3c61]"></div>
            </div>
            <div className="absolute bottom-4 right-6 text-[10px] italic font-semibold text-gray-300 tracking-wider">
              {company.tagline || "Building Reliable Solutions for Tomorrow."}
            </div>
          </div>

          {/* Download Button */}
          <div className="mt-8 w-full max-w-[700px]">
            <button
              onClick={downloadCard}
              disabled={isGenerating}
              className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition shadow-lg ${
                isGenerating
                  ? "bg-gray-400 cursor-not-allowed text-white"
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
            >
              <FontAwesomeIcon icon={faDownload} />
              {isGenerating ? "Generating High-Res PNG..." : "Download Employee Visiting Card"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitingCardGenerator;