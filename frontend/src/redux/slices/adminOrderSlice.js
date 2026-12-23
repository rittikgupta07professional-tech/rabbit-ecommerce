
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/api/admin/orders`;

// Always get the latest token when making a request
const getAuthHeaders = () => {
  const storedToken = localStorage.getItem("userToken");

  let token = storedToken;

  try {
    if (storedToken) {
      token = JSON.parse(storedToken);
    }
  } catch {
    // Token is already a normal string
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Fetch all orders
export const fetchAllOrders = createAsyncThunk(
  "adminOrders/fetchAllOrders",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        API_URL,
        getAuthHeaders()
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Update order status
export const updateOrderStatus = createAsyncThunk(
  "adminOrders/updateOrderStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_URL}/${id}`,
        { status },
        getAuthHeaders()
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Delete order
export const deleteOrder = createAsyncThunk(
  "adminOrders/deleteOrder",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(
        `${API_URL}/${id}`,
        getAuthHeaders()
      );

      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

const adminOrderSlice = createSlice({
  name: "adminOrders",

  initialState: {
    orders: [],
    totalOrders: 0,
    totalSales: 0,
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // Fetch orders
      .addCase(fetchAllOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;

        // Supports either an array or { orders: [] }
        const orders = Array.isArray(action.payload)
          ? action.payload
          : action.payload.orders || [];

        state.orders = orders;
        state.totalOrders = orders.length;

        state.totalSales = orders.reduce(
          (total, order) => total + Number(order.totalPrice || 0),
          0
        );
      })

      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Update order
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const updatedOrder = action.payload.order || action.payload;

        const index = state.orders.findIndex(
          (order) => order._id === updatedOrder._id
        );

        if (index !== -1) {
          state.orders[index] = updatedOrder;
        }

        state.totalSales = state.orders.reduce(
          (total, order) => total + Number(order.totalPrice || 0),
          0
        );
      })

      // Delete order
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter(
          (order) => order._id !== action.payload
        );

        state.totalOrders = state.orders.length;

        state.totalSales = state.orders.reduce(
          (total, order) => total + Number(order.totalPrice || 0),
          0
        );
      });
  },
});

export default adminOrderSlice.reducer;
