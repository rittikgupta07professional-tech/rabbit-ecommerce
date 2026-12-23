import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/api/admin/users`;

const getAuthHeaders = () => {
  const storedToken = localStorage.getItem("userToken");

  let token = storedToken;

  try {
    if (storedToken) {
      token = JSON.parse(storedToken);
    }
  } catch {
    // Token was stored as a normal string.
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Fetch all users

export const fetchUsers = createAsyncThunk(
  "admin/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(API_URL, getAuthHeaders());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Add user

export const addUser = createAsyncThunk(
  "admin/addUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(API_URL, userData, getAuthHeaders());

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Update user

export const updateUser = createAsyncThunk(
  "admin/updateUser",
  async ({ id, name, email, role }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_URL}/${id}`,
        { name, email, role },
        getAuthHeaders(),
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// Delete user

export const deleteUser = createAsyncThunk(
  "admin/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/${id}`, getAuthHeaders());

      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

const adminSlice = createSlice({
  name: "admin",

  initialState: {
    users: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // Fetch users

      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        state.users = Array.isArray(action.payload)
          ? action.payload
          : action.payload.users || [];
      })

      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Add user

      .addCase(addUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(addUser.fulfilled, (state, action) => {
        state.loading = false;

        state.users.push(action.payload.user || action.payload);
      })

      .addCase(addUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Update user

      .addCase(updateUser.fulfilled, (state, action) => {
        const updatedUser = action.payload.user || action.payload;

        const userIndex = state.users.findIndex(
          (user) => user._id === updatedUser._id,
        );

        if (userIndex !== -1) {
          state.users[userIndex] = updatedUser;
        }
      })

      .addCase(updateUser.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })

      // Delete user

      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((user) => user._id !== action.payload);
      })

      .addCase(deleteUser.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });
  },
});

export default adminSlice.reducer;
