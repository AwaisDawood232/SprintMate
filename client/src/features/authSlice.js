import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

// Loads the current user from the server (used when the app first opens).
export const fetchMe = createAsyncThunk('auth/me', async () => (await api.get('/auth/me')).data.user);

// Logs the user out.
export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await api.post('/auth/logout');
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: true },
  reducers: {
    // Stores the logged-in user after login, verification or Google sign-in.
    setUser: (state, action) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload; s.loading = false; })
      .addCase(fetchMe.rejected, (s) => { s.user = null; s.loading = false; })
      .addCase(logoutUser.fulfilled, (s) => { s.user = null; });
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;

