import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { QRCodeCanvas } from "qrcode.react";
import {
  CalendarDays,
  MapPin,
  FileText,
  LogOut,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Organizer = () => {
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("events");
  const navigate = useNavigate();

  // ===== SELL MODAL =====
  const [showSellModal, setShowSellModal] = useState(false);
  const [sellEventId, setSellEventId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedTickets, setSelectedTickets] = useState([]);

  // ===== COUPONS =====
  const [coupons, setCoupons] = useState([]);
  const [selectedCoupon, setSelectedCoupon] = useState(null);

  // ===== CUSTOMER FORM =====
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");

  // ===== UPI ID =====
  const [upiId, setUpiId] = useState("");
  const [gstPercentage, setGstPercentage] = useState(0);
  const [serviceChargePercentage, setServiceChargePercentage] = useState(0);
  // ===== SUCCESS MODAL =====
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingData, setBookingData] = useState(null);

  // ================= FETCH EVENTS =================
  const fetchAssignedEvents = async () => {
    try {
      const res = await axios.get(
        "https://event-management-api-production-94b1.up.railway.app/api/events/assigned",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setEvents(res.data);
    } catch {
      toast.error("Failed to load events");
    }
  };

  useEffect(() => {
    fetchAssignedEvents();
  }, []);

  const upcomingEvents = events.filter((event) => {
    if (!event.eventDate) return true;

    return new Date(event.eventDate).getTime() >= Date.now();
  });

  const pastEvents = events.filter((event) => {
    if (!event.eventDate) return false;

    return new Date(event.eventDate).getTime() < Date.now();
  });

  const displayedEvents = activeTab === "past" ? pastEvents : upcomingEvents;

  // ================= LOGOUT =================
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  // ================= WHATSAPP =================
  //   const sendWhatsApp = (booking) => {
  //     if (!booking?.customerPhone) {
  //       toast.error("Phone missing");
  //       return;
  //     }

  //     const phone = booking.customerPhone.replace(/\D/g, "");

  //     // 🧾 Build ticket details
  //     let itemsText = "";
  //     if (booking.items && booking.items.length > 0) {
  //       itemsText = booking.items
  //         .map(
  //           (item) =>
  //             `• ${item.categoryName} x${item.quantity} - ₹${item.total}`
  //         )
  //         .join("\n");
  //     }

  //     // 📅 Format date
  //     const date = new Date(booking.bookingTime).toLocaleString();

  //     // 💬 Final message
  //     const message = `🎉 *Booking Confirmed!*

  // 🆔 Booking ID: ${booking.bookingId}
  // 👤 Customer: ${booking.customerName}

  // 🎟️ Tickets:
  // ${itemsText}

  // 💰 Total: ₹${booking.totalAmount}
  // 💳 Payment: ${booking.paymentStatus} (${booking.paymentMethod})

  // 📅 Date: ${date}

  //  Thank you for booking!`;

  //     const url = `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;

  //     // 📱 Mobile friendly redirect
  //     window.location.href = url;
  //   };

  const sendWhatsApp = (booking) => {
    if (!booking?.customerPhone) {
      toast.error("Phone missing");
      return;
    }

    const phone = booking.customerPhone.replace(/\D/g, "");

    // 🔗 Ticket URL (IMPORTANT)
    const ticketUrl = `https://www.eventguide.in/ticket?bookingId=${booking.bookingId}`;

    // 🧾 Items
    let itemsText = "";
    if (booking.items && booking.items.length > 0) {
      itemsText = booking.items
        .map(
          (item) =>
            `• ${item.categoryName} x${item.quantity} - ₹${item.total}`
        )
        .join("\n");
    }

    const date = new Date(booking.bookingTime).toLocaleString();
    const message = `🎉 *Booking Confirmed!*

    🆔 Booking ID: ${booking.bookingId}
    👤 Customer: ${booking.customerName}

    🎟️ Tickets:
    ${itemsText}

    💵 Ticket Amount: ₹${booking.totalAmount}

    ${booking.discount > 0 ? `🏷️ Discount: -₹${booking.discount}\n` : ""}
    ${booking.appServiceCharge > 0 ? `🧾 App Service: ${booking.appServiceCharge}%\n` : ""}
    ${booking.gstAmount > 0 ? `📌 GST: ₹${booking.gstAmount}\n` : ""}
    💰 Final Amount: ₹${booking.finalAmount}

    💳 Payment:
     ${booking.paymentStatus}
    (${booking.paymentMethod})

    📅 Date:
     ${date}

    🎟️ View Ticket:
     ${ticketUrl}

    Thank you for booking!`;
    const url = `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;

    window.location.href = url;
  };


  // ================= OPEN MODAL =================
  const openSellModal = async (eventId) => {
    console.log("Selected Event ID:", eventId);

    setSellEventId(eventId);
    setShowSellModal(true);
    setSelectedTickets([]);
    setCategories([]);
    setUpiId("");
    setCoupons([]);
    setSelectedCoupon(null);

    setCustomerName("");
    setCustomerPhone("");
    setCouponCode("");
    setPaymentMethod("CASH");

    try {
      // ===== CATEGORIES =====
      const catRes = await axios.get(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${eventId}/categories`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setCategories(catRes.data.filter(
        (category) => category.active !== false && category.visibleToAgent === true
      ));

      // ===== UPI =====
      const upiRes = await axios.get(
        `https://event-management-api-production-94b1.up.railway.app/api/event-config/${eventId}/upi`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setUpiId(upiRes.data);


      // ===== GST =====
      const gstRes = await axios.get(
        `https://event-management-api-production-94b1.up.railway.app/api/event-config/${eventId}/gst`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setGstPercentage(gstRes.data || 0);



      // ===== APP SERVICE =====
      const serviceRes = await axios.get(
        `https://event-management-api-production-94b1.up.railway.app/api/event-config/${eventId}/service-charge`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

     setServiceChargePercentage(
        Number(serviceRes.data || 0)
    );

      // ===== COUPONS =====
      const couponRes = await axios.get(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${eventId}/coupons`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      console.log("All Coupons API:", couponRes.data);

      const filteredCoupons = couponRes.data.filter(
        (c) => c.event?.id === eventId && c.active === true
      );

      console.log("Filtered Coupons:", filteredCoupons);

      setCoupons(filteredCoupons);

    } catch (err) {
      console.error(err);
      toast.error("Failed to load event data");
    }
  };

  // ================= UPDATE QTY =================
  const updateQuantity = (categoryId, quantity) => {
    const qty = parseInt(quantity || 0);

    setSelectedTickets((prev) => {
      const existing = prev.find((t) => t.categoryId === categoryId);

      if (existing) {
        return prev.map((t) =>
          t.categoryId === categoryId ? { ...t, quantity: qty } : t
        );
      }

      return [...prev, { categoryId, quantity: qty }];
    });
  };

  // ================= TOTAL =================
  const getTotalPrice = () => {
    return selectedTickets.reduce((total, t) => {
      const cat = categories.find((c) => c.id === t.categoryId);
      return total + (cat ? cat.price * t.quantity : 0);
    }, 0);
  };

  // ================= DISCOUNT =================
  // const getDiscountedTotal = () => {
  //   const total = getTotalPrice();

  //   if (!selectedCoupon) return total;

  //   const discount = (total * selectedCoupon.discountPercentage) / 100;
  //   return total - discount;
  // };

  const hasSelectedTickets = selectedTickets.some(
    t => t.quantity > 0
  );

  // const getDiscountedTotal = () => {

  //   if (!hasSelectedTickets) {
  //     return 0;
  //   }

  //   let total = getTotalPrice();

  //   // coupon
  //   if (selectedCoupon) {
  //     const discount = (total * selectedCoupon.discountPercentage) / 100;
  //     total -= discount;
  //   }

  //   // app service charge
  //   total += appServiceCharge;
  //   // gst
  //   const gst = (total * gstPercentage) / 100;
  //   return total + gst;
  // };

const getDiscountedTotal = () => {
  if (!hasSelectedTickets) {
    return 0;
  }

  let ticketAmount = getTotalPrice();

  // Coupon discount
  if (selectedCoupon) {
    const discount =
      (ticketAmount * selectedCoupon.discountPercentage) / 100;

    ticketAmount -= discount;
  }

  // Service charge = percentage of discounted ticket amount
  const serviceChargeAmount =
    (ticketAmount * serviceChargePercentage) / 100;

  // GST ONLY on service charge
  const gstAmount =
    (serviceChargeAmount * gstPercentage) / 100;

  return ticketAmount + serviceChargeAmount + gstAmount;
};

  // ================= SELL API =================
const handleSellTickets = async () => {
  if (!customerName || !customerPhone) {
    toast.error("Customer details required");
    return;
  }

  const ticketAmountAfterDiscount =
    getTotalPrice() -
    (
      selectedCoupon
        ? (
            getTotalPrice() *
            selectedCoupon.discountPercentage
          ) / 100
        : 0
    );

  const serviceChargeAmount =
    (ticketAmountAfterDiscount * serviceChargePercentage) / 100;

  const gstAmount =
    (serviceChargeAmount * gstPercentage) / 100;

  const payload = {
    customerName,
    customerPhone,
    couponCode,
    paymentMethod,

    appServiceCharge: serviceChargeAmount,

    gstAmount: gstAmount,

    selections: selectedTickets.filter(
      (t) => t.quantity > 0
    ),
  };

  try {
    const res = await axios.post(
      "https://event-management-api-production-94b1.up.railway.app/api/bookings",
      payload,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    setBookingData(res.data);
    setShowSellModal(false);
    setShowSuccessModal(true);

  } catch (err) {
    console.log(err);

    toast.error(
      err.response?.data?.message ||
      "Booking failed"
    );
  }
};

  // ================= UPI VALUE =================
  const getUpiValue = () => {
    if (!upiId) return "";
    return `upi://pay?pa=${upiId}&pn=Event&am=${getDiscountedTotal()}&cu=INR`;
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow">
        <h1 className="text-2xl font-bold">Organizer Dashboard</h1>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* EVENTS */}
      {/* EVENTS */}

      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <div className="flex gap-8 border-b">

          <button
            onClick={() => setActiveTab("events")}
            className={`pb-3 px-2 font-semibold ${activeTab === "events"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
              }`}
          >
            Events ({upcomingEvents.length})
          </button>

          <button
            onClick={() => setActiveTab("past")}
            className={`pb-3 px-2 font-semibold ${activeTab === "past"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
              }`}
          >
            Past Events ({pastEvents.length})
          </button>

        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {displayedEvents.map((event) => (
          <div key={event.id} className="bg-white p-5 rounded shadow">

            <h2 className="text-xl font-bold">{event.eventName}</h2>

            <div className="flex gap-2 items-center mt-2">
              <CalendarDays size={16} />
              {new Date(event.eventDate).toLocaleString()}
            </div>

            <div className="flex gap-2 items-center mt-2">
              <MapPin size={16} />
              {event.venueName}
            </div>

            <p className="mt-2 text-sm flex gap-2">
              <FileText size={16} />
              {event.eventDescription}
            </p>

            <div className="mt-4 flex gap-3">

              {activeTab === "events" ? (
                <button
                  onClick={() => openSellModal(event.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                >
                  Sell Tickets
                </button>
              ) : (
                <button
                  disabled
                  className="bg-gray-400 text-white px-4 py-2 rounded cursor-not-allowed"
                >
                  Event Completed
                </button>
              )}
{/* 
              <button
                onClick={() => navigate(`/validate-ticket/${event.id}`)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Validate Ticket
              </button> */}

            </div>
          </div>
        ))}
      </div>

      {/* SELL MODAL */}
      {showSellModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center overflow-y-auto ">
          <div className="bg-white p-5 rounded w-[520px] relative">

            <button onClick={() => setShowSellModal(false)} className="absolute right-2 top-2">
              <X />
            </button>

            <input
              placeholder="Customer Name"
              className="border w-full p-2 mb-2"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />

            <input
              placeholder="Customer Phone"
              className="border w-full p-2 mb-2"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />

            {/* COUPON */}
            <select
              className="border w-full p-2 mb-2"
              value={couponCode}
              onChange={(e) => {
                const code = e.target.value;
                setCouponCode(code);

                const selected = coupons.find(
                  (c) => c.code.toLowerCase() === code.toLowerCase()
                );

                setSelectedCoupon(selected || null);
              }}
            >
              <option value="">Select Coupon</option>

              {coupons.length === 0 ? (
                <option disabled>No Coupons Available</option>
              ) : (
                coupons.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.code} ({c.discountPercentage}% OFF)
                  </option>
                ))
              )}
            </select>

            <div className="max-h-48 overflow-auto space-y-2">
              {categories.length === 0 && (
                <p className="border border-dashed rounded-lg p-4 text-center text-sm text-gray-500">
                  No ticket categories available for sale.
                </p>
              )}
              {categories.map((cat) => (
                <div key={cat.id} className="flex justify-between border p-2 rounded">

                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-sm text-gray-500">
                      ₹{cat.price} | Avl: {cat.remainingQuantity}
                    </p>
                  </div>

                  <input
                    type="number"
                    min="0"
                    max={cat.remainingQuantity}
                    className="border w-16"
                    onChange={(e) =>
                      updateQuantity(cat.id, e.target.value)
                    }
                  />
                </div>
              ))}
            </div>

            {/* <div className="mt-3 font-bold">
              Total: ₹{getTotalPrice()}
            </div> */}

            {hasSelectedTickets && (
              <div className="mt-3 border rounded p-3 space-y-1 text-sm">

                <div>
                  Ticket Amount:
                  ₹{getTotalPrice()}
                </div>

                {selectedCoupon && (
                  <div className="text-green-600">
                    Discount:
                    -₹{
                      (
                        getTotalPrice() *
                        selectedCoupon.discountPercentage
                      ) / 100
                    }
                  </div>
                )}

              <div>
  App Service ({serviceChargePercentage}%):
  ₹{
    (
      (
        selectedCoupon
          ? getTotalPrice() -
            (
              getTotalPrice() *
              selectedCoupon.discountPercentage
            ) / 100
          : getTotalPrice()
      ) *
      serviceChargePercentage
    ) / 100
  }
</div>

              <div>
  GST ({gstPercentage}%):
  ₹{
    (
      (
        (
          selectedCoupon
            ? getTotalPrice() -
              (
                getTotalPrice() *
                selectedCoupon.discountPercentage
              ) / 100
            : getTotalPrice()
        ) *
        serviceChargePercentage
      ) / 100 *
      gstPercentage
    ) / 100
  }
</div>

                <hr />

                <div className="font-bold text-green-600 text-lg">
                  Total:
                  ₹{getDiscountedTotal().toFixed(2)}
                </div>

              </div>
            )}



            <select
              className="border w-full p-2 mb-3"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="POS">POS</option>
            </select>

            {paymentMethod === "UPI" && upiId && (
              <div className="flex flex-col items-center my-3">
                <p className="text-sm font-semibold mb-2">
                  Scan & Pay ₹{getDiscountedTotal()}
                </p>

                <QRCodeCanvas value={getUpiValue()} size={90} />

                <p className="text-xs mt-2 text-gray-500">{upiId}</p>
              </div>
            )}

            <button
              onClick={handleSellTickets}
              className="w-full bg-blue-600 text-white py-2 mt-3 rounded"
            >
              Sell Ticket
            </button>

          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccessModal && bookingData && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded w-[400px] text-center">

            <h2 className="text-green-600 text-xl font-bold mb-2">
              Booking Successful ✅
            </h2>

            <p className="mb-4">
              Booking ID: <b>{bookingData.bookingId}</b>
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => sendWhatsApp(bookingData)}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                Send WhatsApp
              </button>

              <button
                onClick={() => setShowSuccessModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                OK
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Organizer;
