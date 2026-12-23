
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/api/admin/products`;

// Get token dynamically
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

// Fetch all admin products
export const fetchAdminProduct = createAsyncThunk(
  "adminProducts/fetchProducts",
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

// Create product
export const createdProduct = createAsyncThunk(
  "adminProducts/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        API_URL,
        productData,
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

// Update product
export const updateProduct = createAsyncThunk(
  "adminProducts/updateProduct",
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_URL}/${id}`,
        productData,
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

// Delete product
export const deleteProduct = createAsyncThunk(
  "adminProducts/deleteProduct",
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

const adminProductSlice = createSlice({
  name: "adminProducts",

  initialState: {
    products: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // Fetch products
      .addCase(fetchAdminProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchAdminProduct.fulfilled, (state, action) => {
        state.loading = false;

        state.products = Array.isArray(action.payload)
          ? action.payload
          : action.payload.products || [];
      })

      .addCase(fetchAdminProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Create product
      .addCase(createdProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createdProduct.fulfilled, (state, action) => {
        state.loading = false;

        const newProduct = action.payload.product || action.payload;

        state.products.push(newProduct);
      })

      .addCase(createdProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Update product
      .addCase(updateProduct.fulfilled, (state, action) => {
        const updatedProduct = action.payload.product || action.payload;

        const index = state.products.findIndex(
          (product) => product._id === updatedProduct._id
        );

        if (index !== -1) {
          state.products[index] = updatedProduct;
        }
      })

      .addCase(updateProduct.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })

      // Delete product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(
          (product) => product._id !== action.payload
        );
      })

      .addCase(deleteProduct.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });
  },
});

export default adminProductSlice.reducer;
