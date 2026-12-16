import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import CreateEventModal from "./CreateEventModal";
import {
  FileText,
  CalendarDays,
  MapPin,
  X,
  MoreVertical
} from "lucide-react";

const EventSection = () => {

  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [activeTab, setActiveTab] = useState("events");

  // UPI
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [upi, setUpi] = useState("");

  const [serviceCharge, setServiceCharge] = useState("");
  const [gstPercentage, setGstPercentage] = useState("");

  const [showServiceChargeModal, setShowServiceChargeModal] = useState(false);
  const [showGstModal, setShowGstModal] = useState(false);

  // Organisers
  const [organisers, setOrganisers] = useState([]);
  const [selectedOrganisers, setSelectedOrganisers] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignEventId, setAssignEventId] = useState(null);

  // Categories
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryEventId, setCategoryEventId] = useState(null);
  const [categories, setCategories] = useState([]);

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    price: "",
    totalQuantity: "",
    visibleToAgent: true
  });

  const [editingCategory, setEditingCategory] = useState(null);
  const [editQuantity, setEditQuantity] = useState("");

  // Coupons
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponEventId, setCouponEventId] = useState(null);
  const [coupons, setCoupons] = useState([]);

  const [couponForm, setCouponForm] = useState({
    code: "",
    discountPercentage: "",
  });

  const [editingCouponId, setEditingCouponId] = useState(null);

  // ================= FETCH EVENTS =================
  const fetchEvents = async () => {
    try {
      const res = await axios.get("https://event-management-api-production-94b1.up.railway.app/api/events", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });
      setEvents(res.data);
    } catch {
      toast.error("Failed to load events");
    }
  };

  useEffect(() => {
    fetchEvents();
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

  // ================= ORGANISERS =================
  const fetchOrganisers = async () => {
    try {
      const res = await axios.get(
        "https://event-management-api-production-94b1.up.railway.app/auth/users/organizers",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      setOrganisers(res.data);
    } catch {
      toast.error("Failed to load organisers");
    }
  };

  const openAssignModal = (id) => {
    setAssignEventId(id);
    setSelectedOrganisers([]);
    setShowAssignModal(true);
    fetchOrganisers();
  };

  const assignOrganisers = async () => {
    if (selectedOrganisers.length === 0) {
      toast.error("Select at least one organiser");
      return;
    }

    try {
      await axios.put(
        `https://event-management-api-production-94b1.up.railway.app/api/events/${assignEventId}/assign-organisers`,
        selectedOrganisers,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      toast.success("Organisers assigned");
      setShowAssignModal(false);
    } catch {
      toast.error("Failed to assign");
    }
  };

  const saveServiceCharge = async (eventId) => {
    if (!serviceCharge) {
      toast.error("Enter service charge");
      return;
    }
    try {
      await axios.post(
        `https://event-management-api-production-94b1.up.railway.app/api/event-config/${eventId}/service-charge`,
        {
          "percentage": Number(serviceCharge)
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      toast.success("Service Charge Saved");
      setShowServiceChargeModal(false);
      setServiceCharge("");
    } catch (err) {
      console.log(err);
      toast.error("Failed to save");
    }

  };


  const saveGst = async (eventId) => {

    if (!gstPercentage) {
      toast.error("Select GST");
      return;
    }

    try {

      await axios.post(
        `https://event-management-api-production-94b1.up.railway.app/api/event-config/${eventId}/gst`,
        Number(gstPercentage),
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json"
          }
        }
      );

      toast.success("GST Charges Saved");
      setShowGstModal(false);
      setGstPercentage("");

    } catch (err) {

      console.log(err);

      toast.error("Failed GST Save");

    }

  };

  // ================= UPI =================
  const saveUpi = async () => {
    if (!upi.trim()) {
      toast.error("Enter valid UPI ID");
      return;
    }

    try {
      await axios.post(
        `https://event-management-api-production-94b1.up.railway.app/api/event-config/${selectedEventId}/upi`,
        { upiId: upi },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      toast.success("UPI saved");
      setShowUpiModal(false);
      setUpi("");
    } catch {
      toast.error("Failed UPI");
    }
  };

  // ================= CATEGORY =================
  const openCategoryModal = async (eventId) => {
    setCategoryEventId(eventId);
    setShowCategoryModal(true);

    try {
      const res = await axios.get(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${eventId}/categories`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      setCategories(res.data);
    } catch {
      toast.error("Failed to load categories");
    }
  };

  const handleCategoryChange = (e) => {
    const { name, value, type, checked } = e.target;

    setCategoryForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const createCategory = async () => {
    const { name, price, totalQuantity } = categoryForm;

    if (!name || !price || !totalQuantity) {
      toast.error("All fields are required");
      return;
    }

    try {
      await axios.post(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${categoryEventId}/categories`,
        categoryForm,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      toast.success("Category created");
      openCategoryModal(categoryEventId);

      setCategoryForm({
        name: "",
        price: "",
        totalQuantity: "",
        visibleToAgent: true,
      });

    } catch {
      toast.error("Failed category");
    }
  };

  const toggleCategoryVisibility = async (category) => {
    const newVisibility = !(category.visibleToAgent ?? true);

    try {
      await axios.put(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${categoryEventId}/categories/${category.id}`,
        {
          visibleToAgent: newVisibility,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success(
        newVisibility
          ? "Ticket category enabled"
          : "Ticket category disabled"
      );

      await openCategoryModal(categoryEventId);

    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Failed to update category visibility"
      );
    }
  };

  // UPDATE CATEGORY QUANTITY
  const updateCategoryQuantity = async () => {
    if (!editingCategory) {
      toast.error("No category selected");
      return;
    }

    if (!editQuantity || Number(editQuantity) <= 0) {
      toast.error("Enter a valid quantity");
      return;
    }

    const additionalQuantity = Number(editQuantity);

    // Current total + additional quantity
    const newTotalQuantity =
      Number(editingCategory.totalQuantity) + additionalQuantity;

    try {
      await axios.put(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${categoryEventId}/categories/${editingCategory.id}`,
        {
          totalQuantity: newTotalQuantity
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      toast.success("Ticket quantity updated");

      // Close popup
      setEditingCategory(null);
      setEditQuantity("");

      // Refresh categories
      await openCategoryModal(categoryEventId);

    } catch (err) {
      console.log(err);

      toast.error(
        err.response?.data?.message ||
        "Failed to update ticket quantity"
      );
    }
  };

  // ================= COUPON =================
  const openCouponModal = async (eventId) => {
    setCouponEventId(eventId);
    setShowCouponModal(true);

    try {
      const res = await axios.get(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${eventId}/coupons`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      setCoupons(res.data);
    } catch {
      toast.error("Failed to load coupons");
    }
  };

  const handleCouponChange = (e) => {
    setCouponForm({ ...couponForm, [e.target.name]: e.target.value });
  };

  const saveCoupon = async () => {
    const { code, discountPercentage } = couponForm;

    if (!code || !discountPercentage) {
      toast.error("All fields required");
      return;
    }

    try {
      if (editingCouponId) {
        await axios.put(
          `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${couponEventId}/coupons/${editingCouponId}`,
          couponForm,
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        toast.success("Coupon updated");
      } else {
        await axios.post(
          `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${couponEventId}/coupons`,
          couponForm,
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        toast.success("Coupon created");
      }

      setCouponForm({ code: "", discountPercentage: "" });
      setEditingCouponId(null);
      openCouponModal(couponEventId);

    } catch {
      toast.error("Failed coupon");
    }
  };

  const editCoupon = (c) => {
    setCouponForm({
      code: c.code,
      discountPercentage: c.discountPercentage,
      validTill: c.validTill?.slice(0, 16)
    });
    setEditingCouponId(c.id);
  };

  const deleteCoupon = async (id) => {
    try {
      await axios.delete(
        `https://event-management-api-production-94b1.up.railway.app/api/admin/events/${couponEventId}/coupons/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      toast.success("Deleted");
      setCoupons((prev) => prev.filter((c) => c.id !== id));
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="p-4">

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Events</h2>

        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Create Event
        </button>
      </div>

      {/* EVENT TABS */}
      <div className="flex gap-8 border-b mb-6">

        <button
          onClick={() => setActiveTab("events")}
          className={`pb-3 px-2 font-semibold transition ${activeTab === "events"
            ? "text-blue-600 border-b-2 border-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Events ({upcomingEvents.length})
        </button>

        <button
          onClick={() => setActiveTab("past")}
          className={`pb-3 px-2 font-semibold transition ${activeTab === "past"
            ? "text-blue-600 border-b-2 border-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Past Events ({pastEvents.length})
        </button>

      </div>

      <div className="grid md:grid-cols-3 gap-5">

        {displayedEvents.map((event) => (
          <div key={event.id} className="shadow-lg p-4 rounded-xl bg-white relative">

            <div className="absolute top-2 right-2">
              <MoreVertical
                className="cursor-pointer"
                onClick={() => setActiveMenu(activeMenu === event.id ? null : event.id)}
              />

              {activeMenu === event.id && (
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-lg z-10">


                  <button
                    onClick={() => {
                      openCouponModal(event.id);
                      setActiveMenu(null);
                    }}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                  >
                    Create Coupons
                  </button>

                  <button onClick={() => { setSelectedEventId(event.id); setShowUpiModal(true); setActiveMenu(null); }} className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                    Configure UPI
                  </button>

                  <button onClick={() => { setSelectedEventId(event.id); setShowServiceChargeModal(true); setActiveMenu(null); }} className="block w-full text-left px-4 py-2 hover:bg-gray-100" >
                    Assign Service Charges
                  </button>

                  <button onClick={() => { setSelectedEventId(event.id); setShowGstModal(true); setActiveMenu(null); }} className="block w-full text-left px-4 py-2 hover:bg-gray-100" >
                    Assign GST Charges
                  </button>

                  <button onClick={() => { openAssignModal(event.id), setActiveMenu(null); }} className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                    Assign Agents
                  </button>

                  <button onClick={() => { openCategoryModal(event.id), setActiveMenu(null); }} className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                    Add Ticket Categories
                  </button>

                </div>
              )}
            </div>

            <h3 className="font-bold text-lg">{event.eventName}</h3>

            <div className="flex gap-2 items-center text-gray-600 mt-2">
              <CalendarDays size={16} />
              {new Date(event.eventDate).toLocaleString()}
            </div>

            <div className="flex gap-2 items-center mt-2">
              <MapPin size={16} /> {event.venueName}
            </div>

            <p className="text-sm mt-2 flex gap-2">
              <FileText size={16} /> {event.eventDescription}
            </p>

            {event.createdBy && (
              <p className="text-sm text-gray-500 mt-1">
                Created by:{" "}
                <span className="font-medium text-gray-700">
                  {event.createdBy.name}
                </span>
              </p>
            )}

          </div>
        ))}

        {displayedEvents.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            {activeTab === "past"
              ? "No past events found."
              : "No upcoming events found."}
          </div>
        )}

      </div>

      {showModal && (
        <CreateEventModal
          onClose={(isCreated) => {
            setShowModal(false);
            if (isCreated) fetchEvents();
          }}
        />
      )}

      {/* CATEGORY MODAL */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-5 rounded w-[500px] relative">
            <button onClick={() => setShowCategoryModal(false)} className="absolute top-2 right-2"><X /></button>
            <h2 className="font-bold mb-3">Ticket Categories</h2>

            <input
              name="name"
              placeholder="Name"
              value={categoryForm.name}
              className="border p-2 w-full mb-2"
              onChange={handleCategoryChange}
            />

            <input
              name="price"
              placeholder="Price"
              value={categoryForm.price}
              className="border p-2 w-full mb-2"
              onChange={handleCategoryChange}
            />

            <input
              name="totalQuantity"
              placeholder="Total Quantity"
              value={categoryForm.totalQuantity}
              className="border p-2 w-full mb-2"
              onChange={handleCategoryChange}
            />
            <div className="flex items-center justify-between border rounded-lg p-3 mb-3">
              <div>
                <p className="font-medium text-sm">
                  Show to Agent
                </p>

                <p className="text-xs text-gray-500">
                  {categoryForm.visibleToAgent
                    ? "Category is visible to agents"
                    : "Category is hidden from agents"}
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="visibleToAgent"
                  aria-label="Show to Agent"
                  checked={categoryForm.visibleToAgent}
                  onChange={handleCategoryChange}
                  className="sr-only peer"
                />

                <div className="
      w-11 h-6 bg-gray-300 rounded-full
      peer peer-checked:bg-green-600
      peer-focus-visible:ring-2
      peer-focus-visible:ring-green-400
      after:content-['']
      after:absolute after:top-[2px]
      after:left-[2px]
      after:bg-white after:rounded-full
      after:h-5 after:w-5
      after:transition-all
      peer-checked:after:translate-x-full
    "></div>
              </label>
            </div>
            <button onClick={createCategory} className="bg-green-600 text-white px-3 py-2 w-full rounded">
              Create Category
            </button>

            {/* <div className="mt-4 max-h-60 overflow-auto">
  {categories.map((c) => (
    <div
      key={c.id}
      className="border p-3 mt-2 rounded-lg"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold capitalize">
            {c.name}
          </p>

          <p className="text-sm text-gray-600">
            Price: ₹{c.price}
          </p>

          <p className="text-sm text-gray-600">
            Total: {c.totalQuantity}
          </p>

          <p className="text-sm text-green-600 font-medium">
            Available: {c.remainingQuantity}
          </p>
        </div>

        <button
          onClick={() => {
            setEditingCategory(c);
            setEditQuantity("");
          }}
          disabled={!c.active}
          className={`px-3 py-1 rounded text-sm ${
            c.active
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          Add Quantity
        </button>
      </div>
    </div>
  ))}
</div> */}

            <div className="mt-4 max-h-60 overflow-auto">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="border p-3 mt-2 rounded-lg"
                >
                  <div className="flex justify-between items-start">

                    {/* Category Details */}
                    <div>
                      <p className="font-semibold capitalize">
                        {c.name}
                      </p>

                      <p className="text-sm text-gray-600">
                        Price: ₹{c.price}
                      </p>

                      <p className="text-sm text-gray-600">
                        Total: {c.totalQuantity}
                      </p>

                      <p className="text-sm text-green-600 font-medium">
                        Available: {c.remainingQuantity}
                      </p>
                    </div>

                    {/* Category Actions */}
                    <div className="flex flex-col items-end gap-3">

                      {/* Existing Add Quantity Button */}
                      <button
                        onClick={() => {
                          setEditingCategory(c);
                          setEditQuantity("");
                        }}
                        disabled={!c.active}
                        className={`px-3 py-1 rounded text-sm ${c.active
                            ? "bg-blue-600 text-white hover:bg-blue-700"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                          }`}
                      >
                        Add Quantity
                      </button>

                      {/* Enable / Disable Toggle */}
                      <div className="flex items-center gap-2">

                        <span
                          className={`text-xs font-medium ${c.visibleToAgent !== false
                              ? "text-green-600"
                              : "text-gray-500"
                            }`}
                        >
                          {c.visibleToAgent !== false
                            ? "Enabled"
                            : "Disabled"}
                        </span>

                        <button
                          type="button"
                          role="switch"
                          aria-label={`Show ${c.name} to agents`}
                          aria-checked={c.visibleToAgent !== false}
                          onClick={() => toggleCategoryVisibility(c)}
                          className={`relative inline-flex h-6 w-11
                items-center rounded-full transition-colors ${c.visibleToAgent !== false
                              ? "bg-green-600"
                              : "bg-gray-300"
                            }`}
                        >
                          <span
                            className={`inline-block h-4 w-4
                  transform rounded-full bg-white
                  transition-transform ${c.visibleToAgent !== false
                                ? "translate-x-6"
                                : "translate-x-1"
                              }`}
                          />
                        </button>

                      </div>
                    </div>
                  </div>

                  {/* Visibility Status */}
                  <div className="border-t mt-3 pt-2">
                    <p
                      className={`text-xs ${c.visibleToAgent !== false
                          ? "text-green-600"
                          : "text-gray-500"
                        }`}
                    >
                      {c.visibleToAgent !== false
                        ? "Visible to agents"
                        : "Hidden from agents"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}



      {editingCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-5 rounded-lg w-96 relative shadow-xl">

            <button
              onClick={() => {
                setEditingCategory(null);
                setEditQuantity("");
              }}
              className="absolute top-2 right-2"
            >
              <X />
            </button>

            <h3 className="font-bold text-lg mb-4">
              Add Ticket Quantity
            </h3>

            <p className="mb-1">
              Category:{" "}
              <span className="font-semibold capitalize">
                {editingCategory.name}
              </span>
            </p>

            <p className="text-sm text-gray-600">
              Current Total: {editingCategory.totalQuantity}
            </p>

            <p className="text-sm text-green-600 mb-4">
              Available: {editingCategory.remainingQuantity}
            </p>

            <input
              type="number"
              min="1"
              value={editQuantity}
              onChange={(e) => setEditQuantity(e.target.value)}
              placeholder="Enter additional quantity"
              className="border p-2 w-full rounded mb-4"
            />

            <div className="flex justify-end gap-2">

              <button
                onClick={() => {
                  setEditingCategory(null);
                  setEditQuantity("");
                }}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>

              <button
                onClick={updateCategoryQuantity}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Add Quantity
              </button>

            </div>

          </div>
        </div>
      )}

      {/* UPI MODAL */}
      {showUpiModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-5 rounded w-96 relative">
            <button onClick={() => setShowUpiModal(false)} className="absolute top-3 right-3"><X size={20} /></button>
            <h3 className="font-bold mb-3">Add UPI</h3>

            <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="Enter UPI" className="border w-full p-2" />

            <div className="flex justify-end gap-2 mt-3">
              <button onClick={() => setShowUpiModal(false)}>Close</button>
              <button onClick={saveUpi} className="bg-green-600 text-white px-3 py-1">Save</button>
            </div>
          </div>
        </div>
      )}

      {showServiceChargeModal && (<div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center"> <div className="bg-white p-5 rounded w-96 relative"> <button onClick={() => setShowServiceChargeModal(false)} className="absolute top-2 right-2" > <X /> </button> <h3 className="font-bold mb-3"> Service Charge </h3> <input type="number" value={serviceCharge} onChange={(e) => setServiceCharge(e.target.value)} className="border p-2 w-full" placeholder="Enter Service Charge" /> <button onClick={() => { saveServiceCharge(selectedEventId); }} className="bg-blue-600 text-white px-3 py-2 mt-3 w-full rounded" > Save </button> </div> </div>)}

      {showGstModal && (<div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center"> <div className="bg-white p-5 rounded w-96 relative"> <button onClick={() => setShowGstModal(false)} className="absolute top-2 right-2" > <X /> </button> <h3 className="font-bold mb-3"> GST Configuration </h3> <select value={gstPercentage} onChange={(e) => setGstPercentage(e.target.value)} className="border p-2 w-full" > <option value=""> Select GST </option> <option value="18"> 18% </option> <option value="22"> 22% </option> <option value="24"> 24% </option> </select> <button onClick={() => { saveGst(selectedEventId); }} className="bg-green-600 text-white px-3 py-2 mt-3 w-full rounded" > Save GST </button> </div> </div>)}


      {/* ORGANISER MODAL */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-5 rounded w-96 relative">
            <button onClick={() => setShowAssignModal(false)} className="absolute top-2 right-2"><X /></button>

            <h2 className="font-bold mb-3">Agent List</h2>

            {organisers.map((o) => (
              <label key={o.id} className="flex justify-between items-center mb-2">
                <div>
                  <input
                    type="checkbox"
                    checked={selectedOrganisers.includes(o.id)}
                    onChange={() =>
                      setSelectedOrganisers((prev) =>
                        prev.includes(o.id)
                          ? prev.filter((x) => x !== o.id)
                          : [...prev, o.id]
                      )
                    }
                  />
                  <span className="ml-2">{o.username}</span>
                </div>

                {selectedOrganisers.includes(o.id) && (
                  <span className="text-green-600 text-sm font-semibold">
                    Assigned
                  </span>
                )}
              </label>
            ))}

            <button onClick={assignOrganisers} className="bg-indigo-600 text-white px-3 py-2 mt-3 w-full">
              Assign
            </button>
          </div>
        </div>
      )}

      {/* COUPON MODAL */}
      {showCouponModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-5 rounded w-[500px] relative">
            <button onClick={() => setShowCouponModal(false)} className="absolute top-2 right-2"><X /></button>

            <h2 className="font-bold mb-3">Coupons</h2>

            <input name="code" placeholder="Code" className="border p-2 w-full mb-2" onChange={handleCouponChange} value={couponForm.code} />
            <input name="discountPercentage" placeholder="Discount %" className="border p-2 w-full mb-2" onChange={handleCouponChange} value={couponForm.discountPercentage} />

            <button onClick={saveCoupon} className="bg-yellow-600 text-white px-3 py-2 w-full rounded">
              {editingCouponId ? "Update Coupon" : "Create Coupon"}
            </button>

            <div className="mt-4 max-h-40 overflow-auto">
              {coupons.filter((c) => c.active).map((c) => (
                <div key={c.id} className="border p-2 mt-2 rounded flex justify-between">
                  <span>{c.code} - {c.discountPercentage}%</span>
                  <div className="flex gap-2">
                    <button onClick={() => editCoupon(c)}>Edit</button>
                    <button onClick={() => deleteCoupon(c.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default EventSection;

