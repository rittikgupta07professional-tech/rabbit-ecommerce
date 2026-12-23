
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = import.meta.env.VITE_BACKEND_URL;

// Get clean JWT token from localStorage
const getToken = () => {
  let token = localStorage.getItem("userToken");

  if (!token) return null;

  // Handle tokens previously saved using JSON.stringify()
  try {
    const parsed = JSON.parse(token);

    if (typeof parsed === "string") {
      token = parsed;
    }
  } catch {
    // Token was already stored as a normal string
  }

  return token.trim().replace(/^"|"$/g, "");
};

// Authorization headers
const getAuthConfig = () => {
  const token = getToken();

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Common error handler
const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Something went wrong"
  );
};

// Normalize product response
const getProduct = (data) => {
  return data?.product || data;
};


// ======================================
// FETCH PRODUCTS WITH FILTERS
// ======================================

export const fetchProductsByFilters = createAsyncThunk(
  "products/fetchByFilters",

  async (filters = {}, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== ""
        ) {
          query.append(key, value);
        }
      });

      const response = await axios.get(
        `${API_URL}/api/products?${query.toString()}`
      );

      return response.data.products || response.data;

    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);


// ======================================
// FETCH SINGLE PRODUCT
// ======================================

export const fetchProductDetails = createAsyncThunk(
  "products/fetchProductDetails",

  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_URL}/api/products/${id}`
      );

      return getProduct(response.data);

    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);


// ======================================
// UPDATE PRODUCT
// ======================================

export const updateProduct = createAsyncThunk(
  "products/updateProduct",

  async ({ id, productData }, { rejectWithValue }) => {
    try {
      if (!id) {
        return rejectWithValue("Product ID is missing.");
      }

      const config = getAuthConfig();

      const response = await axios.put(
        `${API_URL}/api/products/${id}`,
        productData,
        config
      );

      return getProduct(response.data);

    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);


// ======================================
// FETCH SIMILAR PRODUCTS
// ======================================

export const fetchSimilarProducts = createAsyncThunk(
  "products/fetchSimilarProducts",

  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_URL}/api/products/similar/${id}`
      );

      return response.data.products || response.data;

    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);


// ======================================
// INITIAL STATE
// ======================================

const initialState = {
  products: [],
  selectedProduct: null,
  similarProducts: [],

  loading: false,
  updating: false,

  error: null,

  filters: {
    category: "",
    size: "",
    color: "",
    gender: "",
    brand: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "",
    search: "",
    material: "",
    collection: "",
  },
};


// ======================================
// PRODUCT SLICE
// ======================================

const productsSlice = createSlice({
  name: "products",

  initialState,

  reducers: {

    setFilters: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },

    clearFilters: (state) => {
      Object.keys(state.filters).forEach((key) => {
        state.filters[key] = "";
      });
    },

    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },

    clearProductError: (state) => {
      state.error = null;
    },

  },

  extraReducers: (builder) => {

    builder

      // =================================
      // FETCH PRODUCTS
      // =================================

      .addCase(fetchProductsByFilters.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchProductsByFilters.fulfilled, (state, action) => {
        state.loading = false;

        state.products = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(fetchProductsByFilters.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })


      // =================================
      // FETCH SINGLE PRODUCT
      // =================================

      .addCase(fetchProductDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedProduct = null;
      })

      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload;
      })

      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })


      // =================================
      // UPDATE PRODUCT
      // =================================

      .addCase(updateProduct.pending, (state) => {
        state.updating = true;
        state.error = null;
      })

      .addCase(updateProduct.fulfilled, (state, action) => {
        state.updating = false;

        const updatedProduct = action.payload;

        if (!updatedProduct?._id) return;

        // Update products array
        const index = state.products.findIndex(
          (product) => product._id === updatedProduct._id
        );

        if (index !== -1) {
          state.products[index] = updatedProduct;
        }

        // Update selected product
        state.selectedProduct = updatedProduct;
      })

      .addCase(updateProduct.rejected, (state, action) => {
        state.updating = false;

        state.error = action.payload || action.error.message;
      })


      // =================================
      // FETCH SIMILAR PRODUCTS
      // =================================

      .addCase(fetchSimilarProducts.pending, (state) => {
        state.error = null;
      })

      .addCase(fetchSimilarProducts.fulfilled, (state, action) => {
        state.similarProducts = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(fetchSimilarProducts.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });

  },
});

export const {
  setFilters,
  clearFilters,
  clearSelectedProduct,
  clearProductError,
} = productsSlice.actions;

export default productsSlice.reducer;
