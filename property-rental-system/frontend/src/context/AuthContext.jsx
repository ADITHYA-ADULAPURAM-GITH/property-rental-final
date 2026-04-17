import { createContext, useEffect, useMemo, useReducer } from 'react';
import {
  loginAPI,
  logoutAPI,
  meAPI,
  registerAPI,
  switchRoleAPI,
  updateProfileAPI,
} from '../api/authAPI';

export const AuthContext = createContext(null);

const initialState = {
  user: null,
  accessToken: localStorage.getItem('accessToken') || null,
  isLoading: true,
  isAuthenticated: Boolean(localStorage.getItem('accessToken')),
};

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'LOGIN_SUCCESS':
      return { ...state, ...action.payload, isAuthenticated: true, isLoading: false };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    case 'LOGOUT':
      return { ...initialState, isLoading: false, accessToken: null, isAuthenticated: false, user: null };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const saveTokens = ({ accessToken, refreshToken }) => {
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
  };

  const login = async (email, password) => {
    const { data } = await loginAPI({ email, password });
    saveTokens(data.data);
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: { user: data.data.user, accessToken: data.data.accessToken },
    });
    return data.data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await registerAPI({ name, email, password });
    saveTokens(data.data);
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: { user: data.data.user, accessToken: data.data.accessToken },
    });
    return data.data.user;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      if (refreshToken) await logoutAPI(refreshToken);
    } catch (_error) {
      // no-op
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      dispatch({ type: 'LOGOUT' });
    }
  };

  const switchRole = async () => {
    const { data } = await switchRoleAPI();
    dispatch({ type: 'UPDATE_USER', payload: data.data });
    return data.data;
  };

  const updateProfile = async (payload) => {
    const { data } = await updateProfileAPI(payload);
    dispatch({ type: 'UPDATE_USER', payload: data.data });
    return data.data;
  };

  useEffect(() => {
    const init = async () => {
      if (!localStorage.getItem('accessToken')) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }
      try {
        const { data } = await meAPI();
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { user: data.data, accessToken: localStorage.getItem('accessToken') },
        });
      } catch (_error) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        dispatch({ type: 'LOGOUT' });
      }
    };
    init();
  }, []);

  const value = useMemo(
    () => ({ ...state, login, register, logout, switchRole, updateProfile }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
