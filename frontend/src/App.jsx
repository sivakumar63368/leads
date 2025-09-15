import React, { useState, useEffect } from "react";
import axios from "axios";

import { useForm } from "react-hook-form";

const API = "http://localhost:5001";

function App() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  const [leads, setLeads] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [auth, setAuth] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const fetchLeads = async () => {
    try {
      const res = await axios.get(`${API}/leads`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLeads(res.data);
      setAuth(true);
    } catch (err) {
      setAuth(false);
    }
  };
  useEffect(() => {
    if (token) fetchLeads();
  }, [token]);
  const onSubmit = async (data) => {
    try {
      await axios.post(`${API}/leads`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchLeads();
      reset();
    } catch (err) {
      alert("Error saving lead");
    }
  };
  const login = async () => {
    try {
      const res = await axios.post(`${API}/login`, loginData);
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      fetchLeads();
    } catch {
      alert("Invalid credentials");
    }
  };

  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center bggray-100">
        <div className="p-6 bg-white shadow rounded w-96">
          <h2 className="text-xl mb-4">Admin Login</h2>
          <input
            className="border p-2 w-full mb-2"
            placeholder="Username"
            value={loginData.username}
            onChange={(e) =>
              setLoginData({ ...loginData, username: e.target.value })
            }
          />
          <input
            className="border p-2 w-full mb-2"
            type="password"
            placeholder="Password"
            value={loginData.password}
            onChange={(e) =>
              setLoginData({ ...loginData, password: e.target.value })
            }
          />
          <button
            onClick={login}
            className="bg-blue-500 text-white px-4 py-2 rounded w-full"
          >
            Login
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Lead Tracker</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-2
gap-4 bg-white p-4 shadow rounded mb-6"
      >
        <input
          type="date"
          {...register("landing_date", { required: true })}
          className="border p-2"
        />
        <input
          type="date"
          {...register("speaking_date")}
          className="border
p-2"
        />
        <input
          type="date"
          {...register("appointment_date")}
          className="border p-2"
        />
        <input
          placeholder="Business Name"
          {...register("business_name", {
            required: true,
          })}
          className="border p-2"
        />
        <input
          placeholder="Business Location"
          {...register("business_location")}
          className="border p-2"
        />
        <input
          placeholder="Contact Number"
          {...register("contact_number", {
            required: true,
            pattern: /^[0-9]+$/,
          })}
          className="border p-2"
        />
        <input
          placeholder="Number of Reels Wanted"
          type="number"
          {...register("number_of_reels_wanted")}
          className="border p-2"
        />
        <label>
          <input type="checkbox" {...register("quotation_sent")} />
          Quotation Sent
        </label>
        <label>
          <input type="checkbox" {...register("whatsapp_sent")} />
          WhatsApp Sent
        </label>
        <input
          placeholder="Remarks"
          {...register("remarks")}
          className="border p-2 col-span-2"
        />
        <select
          {...register("lead_status", { required: true })}
          className="border p-2"
        >
          <option value="">Select Status</option>
          <option value="inprogress">In Progress</option>
          <option value="intrested">Intrested</option>
          <option value="not-intrested">Not Intrested</option>
          <option value="rnr">RNR</option>
          <option value="postponed">Postponed</option>
          <option value="converted">Converted</option>
          <option value="followup">Followup</option>
        </select>
        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2
rounded col-span-2"
        >
          Add Lead
        </button>
      </form>
      {errors.business_name && (
        <p className="text-red-500">Business Name is required</p>
      )}
      {errors.contact_number && (
        <p className="text-red-500">Valid Contact Number is required</p>
      )}
      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-semibold mb-2">All Leads</h2>
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">Business</th>
              <th className="border p-2">Location</th>
              <th className="border p-2">Contact</th>
              <th className="border p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td className="border p-2">{lead.business_name}</td>
                <td className="border p-2">{lead.business_location}</td>
                <td className="border p-2">{lead.contact_number}</td>
                <td className="border p-2">{lead.lead_status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <a
          href={`${API}/leads/export`}
          className="mt-4 inline-block bgblue-500 text-white px-4 py-2 rounded"
        >
          Export JSON
        </a>
      </div>
    </div>
  );
}
export default App;