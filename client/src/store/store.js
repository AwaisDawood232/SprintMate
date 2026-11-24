import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/authSlice';
import projectReducer from '../features/projectSlice';
import issueReducer from '../features/issueSlice';
import notificationReducer from '../features/notificationSlice';

// Central Redux store that holds the app's global state.
export const store = configureStore({
  reducer: { auth: authReducer, projects: projectReducer, issues: issueReducer, notifications: notificationReducer },
});


