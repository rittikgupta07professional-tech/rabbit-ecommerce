
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const createdCheckout = createAsyncThunk(
  "checkout/createdCheckout",
  async (checkoutData, { rejectWithValue }) => {
    try {
      const storedToken = localStorage.getItem("userToken");

      const token = storedToken?.startsWith('"')
        ? JSON.parse(storedToken)
        : storedToken;

      if (!token) {
        return rejectWithValue("Authentication token not found");
      }

      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/checkout`,
        checkoutData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Checkout creation failed"
      );
    }
  }
);

const checkoutSlice = createSlice({
  name: "checkout",
  initialState: {
    checkout: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCheckout: (state) => {
      state.checkout = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createdCheckout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createdCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.checkout = action.payload;
      })
      .addCase(createdCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCheckout } = checkoutSlice.actions;

export default checkoutSlice.reducer;
