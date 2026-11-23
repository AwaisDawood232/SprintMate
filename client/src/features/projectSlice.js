import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { listProjectsApi, createProjectApi, toggleStarApi } from '../api/projectApi';
import { getError } from '../api/authApi';

// Loads all projects of the logged-in user.
export const fetchProjects = createAsyncThunk('projects/fetch', async () => (await listProjectsApi()).data.projects);

// Creates a project and returns it (or a readable error).
export const createProject = createAsyncThunk('projects/create', async (data, { rejectWithValue }) => {
  try {
    return (await createProjectApi(data)).data.project;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});

// Stars or un-stars a project and returns the new state.
export const toggleStar = createAsyncThunk('projects/star', async (id) => {
  const { data } = await toggleStarApi(id);
  return { id, isStarred: data.isStarred };
});

const projectSlice = createSlice({
  name: 'projects',
  initialState: { items: [], loading: false, loaded: false },
  reducers: {
    // Replaces a project in the list (or adds it) after it was edited.
    upsertProject: (state, action) => {
      const i = state.items.findIndex((p) => p._id === action.payload._id);
      if (i >= 0) state.items[i] = action.payload;
      else state.items.unshift(action.payload);
    },
    // Removes a project from the list after deleting or leaving it.
    removeProject: (state, action) => {
      state.items = state.items.filter((p) => p._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (s) => { s.loading = true; })
      .addCase(fetchProjects.fulfilled, (s, a) => { s.items = a.payload; s.loading = false; s.loaded = true; })
      .addCase(fetchProjects.rejected, (s) => { s.loading = false; })
      .addCase(createProject.fulfilled, (s, a) => { s.items.unshift(a.payload); })
      .addCase(toggleStar.fulfilled, (s, a) => {
        const p = s.items.find((x) => x._id === a.payload.id);
        if (p) p.isStarred = a.payload.isStarred;
      });
  },
});

export const { upsertProject, removeProject } = projectSlice.actions;
export default projectSlice.reducer;

