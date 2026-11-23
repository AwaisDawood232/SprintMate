import { createSlice } from '@reduxjs/toolkit';

// Holds a counter that lists watch so they reload after any issue is created or changed.
const issueSlice = createSlice({
  name: 'issues',
  initialState: { version: 0 },
  reducers: {
    // Bumps the counter to tell every issue list to refresh.
    issueChanged: (state) => {
      state.version += 1;
    },
  },
});

export const { issueChanged } = issueSlice.actions;
export default issueSlice.reducer;

