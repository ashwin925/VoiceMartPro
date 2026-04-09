import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MicButton } from './components/voice/MicButton.jsx';
import { ToastStack } from './components/ui/ToastStack.jsx';
import { VoiceMartContext } from './context/VoiceMartContext.jsx';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis.js';
import { LoginPage } from './pages/LoginPage.jsx';
import { MainPage } from './pages/MainPage.jsx';
import { api } from './services/api.js';
import {
  buildLoginValue,
  findProductMatch,
  normalizeTranscript,
  smoothScrollByInches,
  speechSupported
} from './utils/voiceHelpers.js';
import { logClientAction, logClientError } from './utils/debug.js';

const initialOverlays = {
  cart: false,
  getNow: false,
  wishlist: false,
  search: false,
  recommendation: false,
  system: false
};

const initialSettings = {
  theme: 'dark',
  background: 'slate',
  textScale: 1,
  fontWeight: '500'
};

const tokenStorageKey = 'voicemartz-token';
const isReservedLoginCommand = (normalized) => {
  const commands = [
    'normal mode',
    'voice mode',
    'change mode',
    'change form',
    'refresh',
    'delete',
    'remove',
    'show',
    'hide',
    'sign up',
    'sign in',
    'scroll up',
    'scroll down',
    'go up',
    'go down',
    'username is',
    'user name is',
    'email is',
    'password is',
    'password'
  ];

  return commands.some(
    (command) => normalized === command || normalized.startsWith(`${command} `)
  );
};

const useToastManager = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2000);
  }, []);

  return { toasts, addToast };
};

function App() {
  const [token, setToken] = useState(localStorage.getItem(tokenStorageKey) || '');
  const [booting, setBooting] = useState(true);
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', email: '', password: '' });
  const [loginView, setLoginView] = useState('signup');
  const [loginActiveField, setLoginActiveField] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [currentMode, setCurrentMode] = useState('');
  const [currentFocus, setCurrentFocus] = useState('');
  const [activePage, setActivePage] = useState('login');
  const [lastCommand, setLastCommand] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState('Say "normal mode" or "voice mode" to begin.');
  const [voiceArmed, setVoiceArmed] = useState(false);
  const [overlays, setOverlays] = useState(initialOverlays);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatReply, setChatReply] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [wishlistInput, setWishlistInput] = useState('');
  const [recommendationInput, setRecommendationInput] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [cartSummary, setCartSummary] = useState('Ask for a cart summary anytime.');
  const [settings, setSettings] = useState(initialSettings);
  const { toasts, addToast } = useToastManager();
  const productRefs = useRef({});
  const commandBusyRef = useRef(false);
  const lastSystemSpeechRef = useRef('');
  const { speak, stop, continueSpeech, repeat } = useSpeechSynthesis();

  const flatProducts = useMemo(
    () => products.flatMap((section) => section.items.map((item) => ({ ...item, category: section.category }))),
    [products]
  );

  const feedback = useCallback(
    (message, type = 'info') => {
      logClientAction('Feedback', { message, type, currentMode, activePage });
      setVoiceFeedback(message);
      addToast(message, type);
      if (currentMode === 'mode2') {
        lastSystemSpeechRef.current = normalizeTranscript(message);
        speak(message);
      }
    },
    [addToast, currentMode, speak]
  );

  const speakAction = useCallback(
    (message) => {
      if (currentMode === 'mode2') {
        speak(message);
      }
    },
    [currentMode, speak]
  );

  const finalizeEmailField = useCallback(() => {
    setLoginForm((current) => {
      const trimmed = current.email.trim().toLowerCase();

      if (!trimmed || trimmed.includes('@')) {
        return current;
      }

      return {
        ...current,
        email: `${trimmed}@gmail.com`
      };
    });
  }, []);

  const selectLoginField = useCallback(
    (field, spokenLabel) => {
      if (field !== 'email' && loginActiveField === 'email') {
        finalizeEmailField();
      }

      setLoginActiveField(field);
      logClientAction('Action executed', { action: 'field selected', field, command: spokenLabel });
      feedback(`${field.charAt(0).toUpperCase() + field.slice(1)} tab selected.`);
    },
    [feedback, finalizeEmailField, loginActiveField]
  );

  const runScrollCommand = useCallback((direction, count = 1) => {
    for (let index = 0; index < count; index += 1) {
      window.setTimeout(() => smoothScrollByInches(direction), index * 150);
    }
  }, []);

  const applySystemTheme = useCallback((nextSettings) => {
    const root = document.documentElement;
    const backgrounds =
      nextSettings.theme === 'light'
        ? {
            slate: {
              primary: '241 245 249',
              secondary: '224 231 255',
              panel: '255 255 255 / 0.78',
              panelStrong: '255 255 255 / 0.92',
              line: '15 23 42 / 0.12',
              text: '15 23 42',
              shadow: '148 163 184 / 0.28'
            },
            emerald: {
              primary: '236 253 245',
              secondary: '220 252 231',
              panel: '255 255 255 / 0.8',
              panelStrong: '255 255 255 / 0.92',
              line: '6 78 59 / 0.14',
              text: '6 78 59',
              shadow: '16 185 129 / 0.18'
            },
            amber: {
              primary: '255 251 235',
              secondary: '254 240 138',
              panel: '255 255 255 / 0.8',
              panelStrong: '255 255 255 / 0.92',
              line: '120 53 15 / 0.14',
              text: '120 53 15',
              shadow: '245 158 11 / 0.2'
            }
          }
        : {
            slate: {
              primary: '7 15 32',
              secondary: '15 23 42',
              panel: '15 23 42 / 0.55',
              panelStrong: '30 41 59 / 0.85',
              line: '255 255 255 / 0.12',
              text: '255 255 255',
              shadow: '15 23 42 / 0.35'
            },
            emerald: {
              primary: '3 26 28',
              secondary: '6 45 36',
              panel: '6 45 36 / 0.58',
              panelStrong: '6 78 59 / 0.86',
              line: '255 255 255 / 0.12',
              text: '255 255 255',
              shadow: '6 78 59 / 0.35'
            },
            amber: {
              primary: '36 18 5',
              secondary: '55 27 6',
              panel: '55 27 6 / 0.58',
              panelStrong: '120 53 15 / 0.86',
              line: '255 255 255 / 0.12',
              text: '255 255 255',
              shadow: '120 53 15 / 0.32'
            }
          };
    const background = backgrounds[nextSettings.background] || backgrounds.slate;
    root.style.setProperty('--bg-primary', background.primary);
    root.style.setProperty('--bg-secondary', background.secondary);
    root.style.setProperty('--panel', background.panel);
    root.style.setProperty('--panel-strong', background.panelStrong);
    root.style.setProperty('--line', background.line);
    root.style.setProperty('--text-main', background.text);
    root.style.setProperty('--shadow-main', background.shadow);
    root.style.setProperty('--text-scale', `${nextSettings.textScale}`);
    root.style.setProperty('--font-weight-ui', nextSettings.fontWeight);
  }, []);

  const hydrateUser = useCallback(async (authToken) => {
    const [session, productPayload] = await Promise.all([api.getSession(authToken), api.getProducts()]);
    setUser(session.user);
    setCurrentMode(session.user.preferredMode);
    setProducts(productPayload.categories);
    setActivePage('home');
    setVoiceFeedback('VoiceMartz ready. Click the mic to start main page commands.');
  }, []);

  const refreshCommerceState = useCallback(
    async (authToken = token) => {
      if (!authToken) {
        return;
      }

      const commerceState = await api.getCommerceState(authToken);
      setUser((current) =>
        current
          ? {
              ...current,
              cart: commerceState.cart,
              getNow: commerceState.getNow,
              searchKeywords: commerceState.searchKeywords,
              recommendations: commerceState.recommendations,
              wishlistRequests: commerceState.wishlistRequests
            }
          : current
      );
    },
    [token]
  );

  const registerProductRef = useCallback((id, element) => {
    if (element) {
      productRefs.current[id] = element;
    }
  }, []);

  const focusProduct = useCallback(
    (product) => {
      if (!product) {
        feedback('Item not found.', 'error');
        return;
      }

      setCurrentFocus(product.id);
      setSearchResult(product);
      productRefs.current[product.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      feedback(`Focused ${product.name}.`);
    },
    [feedback]
  );

  const moveFocus = useCallback(
    (direction) => {
      if (!flatProducts.length) {
        return;
      }

      const currentIndex = flatProducts.findIndex((product) => product.id === currentFocus);
      const nextIndex =
        currentIndex === -1
          ? 0
          : direction === 'next'
            ? (currentIndex + 1) % flatProducts.length
            : (currentIndex - 1 + flatProducts.length) % flatProducts.length;

      focusProduct(flatProducts[nextIndex]);
    },
    [currentFocus, flatProducts, focusProduct]
  );

  const openOverlay = useCallback((name) => {
    setOverlays({
      cart: name === 'cart',
      getNow: name === 'getNow',
      wishlist: name === 'wishlist',
      search: name === 'search',
      recommendation: name === 'recommendation',
      system: name === 'system'
    });
    setActivePage(name);
  }, []);

  const closeOverlay = useCallback((name) => {
    setOverlays((current) => ({ ...current, [name]: false }));
    setActivePage('home');
  }, []);

  const addProductToCart = useCallback(
    async (product) => {
      if (!token) {
        return;
      }
      try {
        const response = await api.addToCart(token, product.id);
        setUser((current) => (current ? { ...current, cart: response.cart } : current));
        feedback(response.message);
      } catch (error) {
        feedback(error.message, 'error');
      }
    },
    [feedback, token]
  );

  const addProductToGetNow = useCallback(
    async (product) => {
      if (!token) {
        return;
      }
      try {
        const response = await api.addToGetNow(token, product.id);
        setUser((current) => (current ? { ...current, getNow: response.getNow } : current));
        openOverlay('getNow');
        feedback(response.message);
      } catch (error) {
        feedback(error.message, 'error');
      }
    },
    [feedback, openOverlay, token]
  );

  const summarizeCart = useCallback(async () => {
    if (!token) {
      return;
    }
    try {
      const response = await api.summarizeCart(token);
      setCartSummary(response.summary);
      feedback(response.summary);
    } catch (error) {
      feedback(error.message, 'error');
    }
  }, [feedback, token]);

  const handleSearch = useCallback(
    async (value) => {
      setSearchQuery(value);

      if (!value.trim()) {
        setSearchResult(null);
        return;
      }

      const match = findProductMatch(flatProducts, value);
      setSearchResult(match || null);
      if (match) {
        focusProduct(match);
      }

      if (token) {
        try {
          const response = await api.recordSearch(token, value.trim());
          setUser((current) => (current ? { ...current, searchKeywords: response.searchKeywords } : current));
        } catch (error) {
          addToast(error.message, 'error');
        }
      }
    },
    [addToast, flatProducts, focusProduct, token]
  );

  const handleWishlistSubmit = useCallback(async () => {
    if (!token || !wishlistInput.trim()) {
      feedback('Please enter a product for wishlist.', 'error');
      return;
    }
    try {
      const response = await api.requestWishlist(token, wishlistInput.trim());
      setUser((current) => (current ? { ...current, wishlistRequests: response.wishlistRequests } : current));
      setWishlistInput('');
      feedback(response.message);
    } catch (error) {
      feedback(error.message, 'error');
    }
  }, [feedback, token, wishlistInput]);

  const requestWishlistDirect = useCallback(
    async (productName) => {
      if (!token || !productName.trim()) {
        feedback('Please enter a product for wishlist.', 'error');
        return;
      }
      try {
        const normalizedProduct = productName.trim();
        setWishlistInput(normalizedProduct);
        const response = await api.requestWishlist(token, normalizedProduct);
        setUser((current) => (current ? { ...current, wishlistRequests: response.wishlistRequests } : current));
        feedback(response.message);
      } catch (error) {
        feedback(error.message, 'error');
      }
    },
    [feedback, token]
  );

  const removeWishlistDirect = useCallback(
    async (productName) => {
      if (!token || !productName.trim()) {
        feedback('Please enter a product to remove.', 'error');
        return;
      }
      try {
        const normalizedProduct = productName.trim();
        setWishlistInput(normalizedProduct);
        const response = await api.removeWishlist(token, normalizedProduct);
        setUser((current) => (current ? { ...current, wishlistRequests: response.wishlistRequests } : current));
        feedback(response.message);
      } catch (error) {
        feedback(error.message, 'error');
      }
    },
    [feedback, token]
  );

  const handleRecommendationUpdate = useCallback(
    async (action, keyword) => {
      if (!token || !keyword.trim()) {
        feedback('Recommendation keyword is required.', 'error');
        return;
      }
      try {
        const response = await api.updateRecommendations(token, {
          action,
          keyword: keyword.trim()
        });
        setUser((current) => (current ? { ...current, recommendations: response.recommendations } : current));
        setRecommendationInput('');
        feedback(action === 'add' ? 'Recommendation added.' : 'Recommendation removed.');
      } catch (error) {
        feedback(error.message, 'error');
      }
    },
    [feedback, token]
  );

  const submitChat = useCallback(async () => {
    if (!token || !chatInput.trim()) {
      feedback('Enter a chat request that starts with tell me.', 'error');
      return;
    }
    try {
      setChatLoading(true);
      const response = await api.askChat(token, chatInput.trim());
      setChatReply(response.reply);
      if (currentMode === 'mode2') {
        speak(response.reply);
      }
      setActivePage('chat');
      feedback('Chat reply ready.');
    } catch (error) {
      feedback(error.message, 'error');
    } finally {
      setChatLoading(false);
    }
  }, [chatInput, currentMode, feedback, speak, token]);

  const askChatDirect = useCallback(
    async (prompt) => {
      if (!token || !prompt.trim()) {
        feedback('Enter a chat request that starts with tell me.', 'error');
        return;
      }
      try {
        setChatLoading(true);
        const response = await api.askChat(token, prompt.trim());
        setChatInput(prompt);
        setChatReply(response.reply);
        setActivePage('chat');
        if (currentMode === 'mode2') {
          speak(response.reply);
        }
        feedback('Chat reply ready.');
      } catch (error) {
        feedback(error.message, 'error');
      } finally {
        setChatLoading(false);
      }
    },
    [currentMode, feedback, speak, token]
  );

  const appendToLoginField = useCallback(
    (field, transcript) => {
      if (!field || !transcript.trim()) {
        return;
      }

      const parsed = buildLoginValue(transcript, {
        allowSpaces: field === 'username'
      });

      if (parsed.rejectedSpace) {
        feedback('Spaces are not allowed!', 'error');
      }

      setLoginForm((current) => {
        const incoming =
          field === 'email'
            ? parsed.value
                .toLowerCase()
                .replace(/^at/, '@')
                .replace(/dot/g, '.')
            : parsed.value;
        return {
          ...current,
          [field]: `${current[field]}${incoming}`
        };
      });
    },
    [feedback]
  );

  const deleteFromLoginField = useCallback(() => {
    if (!loginActiveField) {
      feedback('Choose a field first.', 'error');
      return;
    }

    setLoginForm((current) => ({
      ...current,
      [loginActiveField]: current[loginActiveField].slice(0, -1)
    }));
  }, [feedback, loginActiveField]);

  const clearLoginField = useCallback(() => {
    if (!loginActiveField) {
      feedback('Choose a field first.', 'error');
      return;
    }

    setLoginForm((current) => ({
      ...current,
      [loginActiveField]: ''
    }));
  }, [feedback, loginActiveField]);

  const submitLogin = useCallback(async () => {
      try {
        logClientAction('Auth submit started', {
          loginView,
          currentMode,
          username: loginForm.username,
          email: loginForm.email,
          hasPassword: Boolean(loginForm.password)
        });
        if (!currentMode) {
          feedback('Select normal mode or voice mode first.', 'error');
          return;
        }

      if (loginView === 'signup' && !loginForm.username.trim()) {
        feedback('Username is required.', 'error');
        return;
      }

      if (!loginForm.password.trim()) {
        feedback('Password is required.', 'error');
        return;
      }

      const finalEmail = loginForm.email.trim().includes('@')
        ? loginForm.email.trim().toLowerCase()
        : `${loginForm.email.trim().toLowerCase()}@gmail.com`;

      if (!finalEmail || finalEmail === '@gmail.com') {
        feedback(loginView === 'signup' ? 'Email is required for sign up.' : 'Email is required for sign in.', 'error');
        return;
      }

      const requestBody = {
        username: loginForm.username.trim(),
        email: finalEmail,
        password: loginForm.password,
        mode: currentMode
      };

      const response =
        loginView === 'signup'
          ? await api.register(requestBody)
          : await api.login(requestBody);

      localStorage.setItem(tokenStorageKey, response.token);
      setToken(response.token);
      setUser(response.user);
      setCurrentMode(response.user.preferredMode);
      setActivePage('home');
      const message = response.status === 'created' ? 'Account created and signed in.' : 'Signed in successfully.';
      setVoiceFeedback(message);
      if (response.user.preferredMode === 'mode2') {
        speak(message);
      }
    } catch (error) {
      logClientError('Auth submit failed', {
        loginView,
        message: error.message
      });
      feedback(error.message, 'error');
    }
  }, [currentMode, feedback, loginForm.email, loginForm.password, loginForm.username, loginView, speak]);

  const executeAppCommand = useCallback(
    async (spokenText) => {
      if (commandBusyRef.current) {
        logClientAction('Voice command ignored while busy', { spokenText });
        return;
      }

      commandBusyRef.current = true;

      try {
      const normalized = normalizeTranscript(spokenText);
      if (!normalized) {
        return;
      }

      if (lastSystemSpeechRef.current && normalized === lastSystemSpeechRef.current) {
        logClientAction('Ignored system speech echo', { spokenText });
        return;
      }

      setLastCommand(normalized);
      logClientAction('Voice command received', {
        spokenText,
        normalized,
        activePage,
        currentMode,
        loginView,
        loginActiveField,
        voiceArmed
      });

      if (normalized === 'refresh') {
        logClientAction('Action executed', { action: 'refresh' });
        window.location.reload();
        return;
      }

      if (!user) {
        if (!currentMode) {
          if (normalized === 'normal mode') {
            setCurrentMode('mode1');
            setLoginActiveField('');
            logClientAction('Action executed', { action: 'mode selected', value: 'normal mode' });
            feedback('Normal mode selected.');
            return;
          }

          if (normalized === 'voice mode') {
            setCurrentMode('mode2');
            setLoginActiveField('');
            logClientAction('Action executed', { action: 'mode selected', value: 'voice mode' });
            feedback('Voice mode selected.');
            return;
          }

          return;
        }

        if (normalized === 'change mode') {
          const nextMode = currentMode === 'mode2' ? 'mode1' : 'mode2';
          setCurrentMode(nextMode);
          setLoginActiveField('');
          logClientAction('Action executed', {
            action: 'mode changed',
            value: nextMode === 'mode2' ? 'voice mode' : 'normal mode'
          });
          feedback(nextMode === 'mode2' ? 'Voice mode selected.' : 'Normal mode selected.');
          return;
        }

        if (currentMode === 'mode1') {
          return;
        }

        if (normalized === 'scroll up' || normalized === 'go up') {
          logClientAction('Action executed', { action: 'scroll', direction: 'up', area: 'login' });
          smoothScrollByInches('up');
          return;
        }

        if (normalized === 'scroll down' || normalized === 'go down') {
          logClientAction('Action executed', { action: 'scroll', direction: 'down', area: 'login' });
          smoothScrollByInches('down');
          return;
        }

        if (normalized.startsWith('username is ') || normalized.startsWith('user name is ')) {
          if (loginView !== 'signup') {
            feedback('Sign in uses email and password. Say email is instead.');
            return;
          }
          const marker = normalized.startsWith('username is ') ? 'username is ' : 'user name is ';
          selectLoginField('username', marker.trim());
          appendToLoginField('username', spokenText.slice(spokenText.toLowerCase().indexOf(marker) + marker.length));
          return;
        }

        if (normalized.startsWith('email is ')) {
          selectLoginField('email', 'email is');
          appendToLoginField('email', spokenText.slice(spokenText.toLowerCase().indexOf('email is ') + 'email is '.length));
          return;
        }

        if (normalized.startsWith('password is ')) {
          selectLoginField('password', 'password is');
          appendToLoginField('password', spokenText.slice(spokenText.toLowerCase().indexOf('password is ') + 'password is '.length));
          return;
        }

        if (normalized === 'change form') {
          const nextView = loginView === 'signup' ? 'signin' : 'signup';
          setLoginView(nextView);
          setLoginActiveField('');
          setLoginForm((current) => ({
            ...current,
            email: ''
          }));
          logClientAction('Action executed', { action: 'form changed', value: nextView });
          feedback(`Changed to ${nextView === 'signup' ? 'sign up' : 'sign in'} form.`);
          return;
        }

        if (normalized === 'username is' || normalized === 'user name is') {
          if (loginView !== 'signup') {
            feedback('Sign in uses email and password. Say email is instead.');
            return;
          }
          selectLoginField('username', normalized);
          return;
        }

        if (normalized === 'email is') {
          selectLoginField('email', normalized);
          return;
        }

        if (normalized === 'password is' || normalized === 'password') {
          selectLoginField('password', normalized);
          return;
        }

        if (normalized === 'delete') {
          logClientAction('Action executed', { action: 'delete', field: loginActiveField || 'none' });
          deleteFromLoginField();
          return;
        }

        if (normalized === 'remove') {
          logClientAction('Action executed', { action: 'remove', field: loginActiveField || 'none' });
          clearLoginField();
          return;
        }

        if (loginActiveField) {
          if (!isReservedLoginCommand(normalized)) {
            logClientAction('Action executed', { action: 'append text', field: loginActiveField, transcript: spokenText });
            appendToLoginField(loginActiveField, spokenText);
            return;
          }
        }

        if (normalized === 'sign up') {
          if (loginView !== 'signup') {
            feedback('You are on the sign in form. Say change form first.');
            return;
          }
          logClientAction('Action executed', { action: 'submit auth', value: 'sign up' });
          await submitLogin();
          return;
        }

        if (normalized === 'sign in') {
          if (loginView !== 'signin') {
            feedback('You are on the sign up form. Say change form first.');
            return;
          }
          logClientAction('Action executed', { action: 'submit auth', value: 'sign in' });
          await submitLogin();
          return;
        }

        if (normalized === 'show') {
          setPasswordVisible(true);
          feedback('Password is now visible.');
          return;
        }

        if (normalized === 'hide') {
          setPasswordVisible(false);
          feedback('Password is now hidden.');
          return;
        }

        return;
      }

      if (normalized === 'stop') {
        logClientAction('Action executed', { action: 'speech stop' });
        stop();
        return;
      }
      if (normalized === 'continue') {
        logClientAction('Action executed', { action: 'speech continue' });
        continueSpeech();
        return;
      }
      if (normalized === 'say again') {
        logClientAction('Action executed', { action: 'speech repeat' });
        repeat();
        return;
      }
      if (!voiceArmed) {
        return;
      }

      if (normalized === 'help') {
        setHelpOpen(true);
        speakAction('Opening help.');
        return;
      }

      if (normalized === 'scroll up' || normalized === 'go up') {
        speakAction('Scrolling up.');
        runScrollCommand('up', 1);
        return;
      }
      if (normalized === 'scroll down' || normalized === 'go down') {
        speakAction('Scrolling down.');
        runScrollCommand('down', 1);
        return;
      }
      if (normalized === 'scroll up twice' || normalized === 'go up twice') {
        speakAction('Scrolling up twice.');
        runScrollCommand('up', 2);
        return;
      }
      if (normalized === 'scroll down twice' || normalized === 'go down twice') {
        speakAction('Scrolling down twice.');
        runScrollCommand('down', 2);
        return;
      }
      if (normalized === 'scroll up thrice' || normalized === 'go up thrice') {
        speakAction('Scrolling up thrice.');
        runScrollCommand('up', 3);
        return;
      }
      if (normalized === 'scroll down thrice' || normalized === 'go down thrice') {
        speakAction('Scrolling down thrice.');
        runScrollCommand('down', 3);
        return;
      }
      if (normalized.startsWith('focus ')) {
        speakAction('Focusing item.');
        focusProduct(findProductMatch(flatProducts, normalized.replace('focus ', '')));
        return;
      }
      if (normalized === 'remove focus') {
        setCurrentFocus('');
        setSearchResult(null);
        speakAction('Focus removed.');
        feedback('Focus removed.');
        return;
      }
      if (normalized === 'next') {
        speakAction('Moving to next item.');
        moveFocus('next');
        return;
      }
      if (normalized === 'previous') {
        speakAction('Moving to previous item.');
        moveFocus('previous');
        return;
      }
      if (normalized === 'add to cart') {
        const product = flatProducts.find((item) => item.id === currentFocus);
        if (product) {
          speakAction(`Adding ${product.name} to cart.`);
          await addProductToCart(product);
        } else {
          feedback('Focus a product first.', 'error');
        }
        return;
      }
      if (normalized === 'get now' || normalized === 'buy this') {
        const product = flatProducts.find((item) => item.id === currentFocus);
        if (product) {
          speakAction(`Preparing ${product.name} for checkout.`);
          await addProductToGetNow(product);
        } else {
          feedback('Focus a product first.', 'error');
        }
        return;
      }
      if (normalized === 'open cart') {
        speakAction('Opening cart.');
        openOverlay('cart');
        await summarizeCart();
        return;
      }
      if (normalized === 'open wish list') {
        speakAction('Opening wish list.');
        openOverlay('wishlist');
        return;
      }
      if (normalized === 'close wish list' || normalized === 'exit wish list') {
        speakAction('Closing wish list.');
        closeOverlay('wishlist');
        return;
      }
      if (normalized === 'open search') {
        speakAction('Opening search.');
        openOverlay('search');
        return;
      }
      if (normalized === 'exit search') {
        speakAction('Closing search.');
        closeOverlay('search');
        return;
      }
      if (normalized === 'open chat') {
        setActivePage('chat');
        speakAction('Opening chat.');
        feedback('Chat opened. Start with tell me.');
        return;
      }
      if (normalized === 'exit chat') {
        speakAction('Closing chat.');
        setActivePage('home');
        return;
      }
      if (normalized.startsWith('tell me')) {
        await askChatDirect(spokenText);
        return;
      }
      if (normalized === 'open recommendation') {
        speakAction('Opening recommendation.');
        openOverlay('recommendation');
        return;
      }
      if (normalized === 'exit recommendation') {
        speakAction('Closing recommendation.');
        closeOverlay('recommendation');
        return;
      }
      if (normalized === 'add recommendation') {
        const keyword = recommendationInput || user.searchKeywords?.[0];
        if (keyword) {
          await handleRecommendationUpdate('add', keyword);
        } else {
          feedback('No keyword available to add.', 'error');
        }
        return;
      }
      if (normalized.startsWith('remove ')) {
        if (overlays.wishlist) {
          await removeWishlistDirect(spokenText.replace(/remove /i, '').trim());
        } else {
          await handleRecommendationUpdate('remove', normalized.replace('remove ', ''));
        }
        return;
      }
      if (normalized === 'open system') {
        speakAction('Opening system control.');
        openOverlay('system');
        return;
      }
      if (normalized === 'exit system') {
        speakAction('Closing system control.');
        closeOverlay('system');
        return;
      }
      if (normalized === 'change type') {
        const nextMode = currentMode === 'mode2' ? 'mode1' : 'mode2';
        setCurrentMode(nextMode);
        if (nextMode === 'mode2') {
          speak('Type 2 selected.');
        }
        feedback(nextMode === 'mode2' ? 'Type 2 selected.' : 'Type 1 selected.');
        return;
      }
      if (normalized === 'light mode') {
        setSettings((current) => ({ ...current, theme: 'light' }));
        speakAction('Switching to light mode.');
        feedback('Light mode enabled.');
        return;
      }
      if (normalized === 'dark mode') {
        setSettings((current) => ({ ...current, theme: 'dark' }));
        speakAction('Switching to dark mode.');
        feedback('Dark mode enabled.');
        return;
      }
      if (normalized.startsWith('change background color to ')) {
        const color = normalized.replace('change background color to ', '');
        setSettings((current) => ({
          ...current,
          background: ['slate', 'emerald', 'amber'].includes(color) ? color : current.background
        }));
        speakAction(`Changing background color to ${color}.`);
        feedback(`Background changed to ${color}.`);
        return;
      }
      if (normalized === 'enlarge text') {
        setSettings((current) => ({ ...current, textScale: Math.min(current.textScale + 0.1, 1.4) }));
        speakAction('Enlarging text.');
        feedback('Text enlarged.');
        return;
      }
      if (normalized === 'shrink text') {
        setSettings((current) => ({ ...current, textScale: Math.max(current.textScale - 0.1, 0.9) }));
        speakAction('Shrinking text.');
        feedback('Text shrunk.');
        return;
      }
      if (normalized === 'bold text') {
        setSettings((current) => ({ ...current, fontWeight: '700' }));
        speakAction('Applying bold text.');
        feedback('Bold text applied.');
        return;
      }
      if (normalized === 'semi-bold') {
        setSettings((current) => ({ ...current, fontWeight: '600' }));
        speakAction('Applying semi bold text.');
        feedback('Semi-bold text applied.');
        return;
      }
      if (normalized === 'list commands') {
        setHelpOpen(true);
        speakAction('Opening command list.');
        feedback('Commands listed on screen.');
        return;
      }
      if (normalized === 'proceed') {
        closeOverlay('cart');
        openOverlay('getNow');
        speakAction('Proceeding to checkout.');
        feedback('Proceeding to checkout.');
        return;
      }
      if (normalized === 'summarize cart') {
        speakAction('Summarizing cart.');
        await summarizeCart();
        return;
      }
      if (normalized.startsWith('add ') && overlays.wishlist) {
        const product = spokenText.replace(/add /i, '').trim();
        setWishlistInput(product);
        await requestWishlistDirect(product);
        return;
      }
      if (normalized === 'ok') {
        if (overlays.recommendation && recommendationInput.trim()) {
          await handleRecommendationUpdate('add', recommendationInput.trim());
        }
        return;
      }
      if (normalized === 'cancel') {
        setRecommendationInput('');
        feedback('Action cancelled.');
        return;
      }
      if (normalized === 'exit') {
        setHelpOpen(false);
        setOverlays(initialOverlays);
        setActivePage('home');
      }
      } finally {
        commandBusyRef.current = false;
      }
    },
    [
      addProductToCart,
      addProductToGetNow,
      appendToLoginField,
      clearLoginField,
      closeOverlay,
      continueSpeech,
      currentFocus,
      currentMode,
      deleteFromLoginField,
      feedback,
      flatProducts,
      handleRecommendationUpdate,
      helpOpen,
      loginActiveField,
      loginView,
      moveFocus,
      openOverlay,
      overlays.recommendation,
      overlays.wishlist,
      recommendationInput,
      removeWishlistDirect,
      repeat,
      requestWishlistDirect,
      runScrollCommand,
      selectLoginField,
      speak,
      speakAction,
      stop,
      askChatDirect,
      submitLogin,
      summarizeCart,
      user,
      voiceArmed
    ]
  );

  const onSpeechError = useCallback(
    (error) => {
      if (error !== 'no-speech') {
        logClientError('Voice handler error', { error });
        addToast(`Voice recognition error: ${error}`, 'error');
      }
    },
    [addToast]
  );

  const voiceEnabled = speechSupported();
  const { supported, listening } = useSpeechRecognition({
    enabled: voiceEnabled && (!user || voiceArmed),
    onResult: executeAppCommand,
    onError: onSpeechError
  });

  useEffect(() => {
    applySystemTheme(settings);
  }, [applySystemTheme, settings]);

  useEffect(() => {
    const boot = async () => {
      try {
        const productPayload = await api.getProducts();
        setProducts(productPayload.categories);
        if (token) {
          await hydrateUser(token);
          await refreshCommerceState(token);
        }
      } catch (error) {
        addToast(error.message, 'error');
        localStorage.removeItem(tokenStorageKey);
        setToken('');
      } finally {
        setBooting(false);
      }
    };
    boot();
  }, [addToast, hydrateUser, refreshCommerceState, token]);

  const contextValue = useMemo(
    () => ({
      user,
      products,
      currentMode,
      currentFocus,
      activePage
    }),
    [activePage, currentFocus, currentMode, products, user]
  );

  if (booting) {
    return <div className="flex min-h-screen items-center justify-center text-white">Loading VoiceMartz...</div>;
  }

  return (
    <VoiceMartContext.Provider value={contextValue}>
      {!user ? (
        <LoginPage
          mode={currentMode}
          loginView={loginView}
          loginForm={loginForm}
          loginActiveField={loginActiveField}
          passwordVisible={passwordVisible}
          onViewChange={(view) => {
            setLoginView(view);
            setLoginActiveField('');
            setPasswordVisible(false);
            if (view === 'signin') {
              setLoginForm((current) => ({ ...current, email: '' }));
            }
          }}
          onModeSelect={(mode) => {
            if (currentMode) {
              feedback('Mode already selected. Say refresh to start over.');
              return;
            }
            setCurrentMode(mode);
            setLoginActiveField('');
            feedback(mode === 'mode2' ? 'Voice mode selected. Say username is, email is, or password is.' : 'Normal mode selected.');
          }}
          onVoiceShortcut={() => {
            if (currentMode && currentMode !== 'mode2') {
              feedback('Mode already selected. Say refresh to start over.');
              return;
            }
            if (!currentMode) {
              setCurrentMode('mode2');
              feedback('Voice mode selected. Say username is, email is, or password is.');
            }
          }}
          onFieldFocus={(field) => {
            setLoginActiveField(field);
            logClientAction('Mouse focus changed field', { field });
          }}
          onPasswordVisibilityChange={setPasswordVisible}
          onFieldChange={(field, value) =>
            setLoginForm((current) => ({
              ...current,
              [field]: field === 'email' ? value.toLowerCase() : value
            }))
          }
          onSubmit={submitLogin}
          listening={listening}
          voiceEnabled={voiceEnabled && supported}
          feedback={voiceFeedback}
        />
      ) : (
        <>
          <MainPage
            products={products}
            focusedProductId={currentFocus}
            registerProductRef={registerProductRef}
            onAddToCart={addProductToCart}
            onGetNow={addProductToGetNow}
            currentMode={currentMode}
            activePage={activePage}
            lastCommand={lastCommand}
            voiceFeedback={voiceFeedback}
            listening={listening}
            searchQuery={searchQuery}
            onSearchChange={handleSearch}
            onOpenCart={() => {
              openOverlay('cart');
              summarizeCart().catch(() => undefined);
            }}
            onOpenGetNow={() => openOverlay('getNow')}
            onOpenWishlist={() => openOverlay('wishlist')}
            onProceedCart={() => {
              closeOverlay('cart');
              openOverlay('getNow');
            }}
            overlays={overlays}
            cart={user.cart || []}
            getNow={user.getNow || []}
            cartSummary={cartSummary}
            wishlistRequests={user.wishlistRequests || []}
            wishlistInput={wishlistInput}
            onWishlistInputChange={setWishlistInput}
            onWishlistSubmit={handleWishlistSubmit}
            onWishlistRemove={removeWishlistDirect}
            chatInput={chatInput}
            onChatInputChange={(value) => {
              setChatInput(value);
              setActivePage('chat');
            }}
            onChatSubmit={submitChat}
            chatReply={chatReply}
            chatLoading={chatLoading}
            recommendationInput={recommendationInput}
            onRecommendationInputChange={setRecommendationInput}
            onRecommendationAdd={() => handleRecommendationUpdate('add', recommendationInput)}
            onRecommendationRemove={(value) => handleRecommendationUpdate('remove', value)}
            recommendations={user.recommendations || []}
            settings={settings}
            onSystemColor={(background) => setSettings((current) => ({ ...current, background }))}
            onSystemTextChange={(action) =>
              setSettings((current) => ({
                ...current,
                textScale:
                  action === 'enlarge'
                    ? Math.min(current.textScale + 0.1, 1.4)
                    : Math.max(current.textScale - 0.1, 0.9)
              }))
            }
            onSystemWeightChange={(weight) =>
              setSettings((current) => ({
                ...current,
                fontWeight: weight === 'bold' ? '700' : '600'
              }))
            }
            onCloseOverlay={closeOverlay}
            searchResult={searchResult}
            helpOpen={helpOpen}
          />
          <MicButton
            armed={voiceArmed}
            onClick={() => {
              setVoiceArmed((current) => !current);
              feedback(!voiceArmed ? 'Mic armed. Main page commands are ready.' : 'Mic disabled.');
            }}
          />
        </>
      )}

      <ToastStack toasts={toasts} />
    </VoiceMartContext.Provider>
  );
}

export default App;
