
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/api/orders`;

const getToken = () => {
    const storedToken = localStorage.getItem("userToken");

    if (!storedToken) return null;

    try {
        return JSON.parse(storedToken);
    } catch {
        return storedToken;
    }
};

const getAuthConfig = () => {
    const token = getToken();

    return {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
};

// Fetch logged-in user's orders
export const fetchUserOrders = createAsyncThunk(
    "orders/fetchUserOrders",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${API_URL}/my-orders`,
                getAuthConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || {
                    message: error.message,
                }
            );
        }
    }
);

// Fetch order details by ID
export const fetchOrderDetails = createAsyncThunk(
    "orders/fetchOrderDetails",
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${API_URL}/${orderId}`,
                getAuthConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || {
                    message: error.message,
                }
            );
        }
    }
);

const orderSlice = createSlice({
    name: "orders",

    initialState: {
        orders: [],
        totalOrders: 0,
        orderDetails: null,
        loading: false,
        error: null,
    },

    reducers: {
        clearOrderError: (state) => {
            state.error = null;
        },
    },

    extraReducers: (builder) => {
        builder

            // Fetch user orders
            .addCase(fetchUserOrders.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(fetchUserOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.orders = Array.isArray(action.payload)
                    ? action.payload
                    : action.payload.orders || [];

                state.totalOrders = state.orders.length;
            })

            .addCase(fetchUserOrders.rejected, (state, action) => {
                state.loading = false;
                state.error =
                    action.payload?.message ||
                    action.error.message ||
                    "Failed to fetch orders";
            })

            // Fetch order details
            .addCase(fetchOrderDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.orderDetails = null;
            })

            .addCase(fetchOrderDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.orderDetails = action.payload;
            })

            .addCase(fetchOrderDetails.rejected, (state, action) => {
                state.loading = false;
                state.error =
                    action.payload?.message ||
                    action.error.message ||
                    "Failed to fetch order details";
            });
    },
});

export const { clearOrderError } = orderSlice.actions;

export default orderSlice.reducer;
