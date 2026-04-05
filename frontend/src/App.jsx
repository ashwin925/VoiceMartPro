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

const initialOverlays = {
  cart: false,
  getNow: false,
  wishlist: false,
  search: false,
  recommendation: false,
  system: false
};

const initialSettings = {
  background: 'slate',
  textScale: 1,
  fontWeight: '500'
};

const tokenStorageKey = 'voicemartz-token';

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
  const [currentMode, setCurrentMode] = useState('');
  const [currentFocus, setCurrentFocus] = useState('');
  const [activePage, setActivePage] = useState('login');
  const [lastCommand, setLastCommand] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState('Say "normal mode" or "voice mode" to begin.');
  const [voiceArmed, setVoiceArmed] = useState(false);
  const [commandModeSelectionOpen, setCommandModeSelectionOpen] = useState(false);
  const [overlays, setOverlays] = useState(initialOverlays);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatReply, setChatReply] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [wishlistInput, setWishlistInput] = useState('');
  const [recommendationInput, setRecommendationInput] = useState('');
  const [cartSummary, setCartSummary] = useState('Ask for a cart summary anytime.');
  const [settings, setSettings] = useState(initialSettings);
  const { toasts, addToast } = useToastManager();
  const productRefs = useRef({});
  const { speak, stop, continueSpeech, repeat } = useSpeechSynthesis();

  const flatProducts = useMemo(
    () => products.flatMap((section) => section.items.map((item) => ({ ...item, category: section.category }))),
    [products]
  );

  const feedback = useCallback(
    (message, type = 'info') => {
      setVoiceFeedback(message);
      addToast(message, type);
      if (currentMode === 'mode2') {
        speak(message);
      }
    },
    [addToast, currentMode, speak]
  );

  const applySystemTheme = useCallback((nextSettings) => {
    const root = document.documentElement;
    const backgrounds = {
      slate: { primary: '7 15 32', secondary: '15 23 42' },
      emerald: { primary: '3 26 28', secondary: '6 45 36' },
      amber: { primary: '36 18 5', secondary: '55 27 6' }
    };
    const background = backgrounds[nextSettings.background] || backgrounds.slate;
    root.style.setProperty('--bg-primary', background.primary);
    root.style.setProperty('--bg-secondary', background.secondary);
    root.style.setProperty('--text-scale', `${nextSettings.textScale}`);
    root.style.setProperty('--font-weight-ui', nextSettings.fontWeight);
  }, []);

  const hydrateUser = useCallback(async (authToken) => {
    const [session, productPayload] = await Promise.all([api.getSession(authToken), api.getProducts()]);
    setUser(session.user);
    setCurrentMode(session.user.preferredMode);
    setProducts(productPayload.categories);
    setActivePage('home');
    setVoiceFeedback('VoiceMartz ready. Use the mic and say activate.');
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
      setSelectedProduct(product);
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
        const response = await api.requestWishlist(token, productName.trim());
        setWishlistInput('');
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
        const incoming = field === 'email' ? parsed.value.toLowerCase() : parsed.value;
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

  const submitLogin = useCallback(async () => {
    try {
      if (!currentMode) {
        feedback('Select normal mode or voice mode first.', 'error');
        return;
      }

      if (!loginForm.username.trim()) {
        feedback('Username is required.', 'error');
        return;
      }

      if (!loginForm.password.trim()) {
        feedback('Password is required.', 'error');
        return;
      }

      if (loginView === 'signup' && !loginForm.email.trim()) {
        feedback('Email is required for sign up.', 'error');
        return;
      }

      const requestBody = {
        username: loginForm.username.trim(),
        email: loginForm.email.trim().toLowerCase(),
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
      feedback(error.message, 'error');
    }
  }, [currentMode, feedback, loginForm.email, loginForm.password, loginForm.username, loginView, speak]);

  const executeAppCommand = useCallback(
    async (spokenText) => {
      const normalized = normalizeTranscript(spokenText);
      if (!normalized) {
        return;
      }

      setLastCommand(normalized);

      if (!user) {
        if (normalized.startsWith('username is ') || normalized.startsWith('user name is ')) {
          if (currentMode !== 'mode2') {
            return;
          }
          const marker = normalized.startsWith('username is ') ? 'username is ' : 'user name is ';
          setLoginActiveField('username');
          appendToLoginField('username', spokenText.slice(spokenText.toLowerCase().indexOf(marker) + marker.length));
          return;
        }

        if (normalized.startsWith('email is ')) {
          if (currentMode !== 'mode2') {
            return;
          }
          if (loginView !== 'signup') {
            feedback('Email field is available only on the sign up form.');
            return;
          }
          setLoginActiveField('email');
          appendToLoginField('email', spokenText.slice(spokenText.toLowerCase().indexOf('email is ') + 'email is '.length));
          return;
        }

        if (normalized.startsWith('password is ')) {
          if (currentMode !== 'mode2') {
            return;
          }
          setLoginActiveField('password');
          appendToLoginField('password', spokenText.slice(spokenText.toLowerCase().indexOf('password is ') + 'password is '.length));
          return;
        }

        if (normalized === 'normal mode') {
          if (currentMode) {
            feedback('Mode already selected. Say refresh to start over.');
            return;
          }
          setCurrentMode('mode1');
          setLoginActiveField('');
          feedback('Normal mode selected. You can type or switch forms with the link.');
          return;
        }
        if (normalized === 'voice mode') {
          if (currentMode) {
            feedback('Mode already selected. Say refresh to start over.');
            return;
          }
          setCurrentMode('mode2');
          feedback('Voice mode selected. Say username is, email is, or password is to choose a field.');
          return;
        }

        if (normalized === 'refresh') {
          window.location.reload();
          return;
        }

        if (normalized === 'change form') {
          if (currentMode !== 'mode2') {
            feedback('Change form by voice is available in voice mode.');
            return;
          }
          const nextView = loginView === 'signup' ? 'signin' : 'signup';
          setLoginView(nextView);
          setLoginActiveField('');
          setLoginForm((current) => ({
            ...current,
            email: ''
          }));
          feedback(`Changed to ${nextView === 'signup' ? 'sign up' : 'sign in'} form.`);
          return;
        }

        if (normalized === 'username is' || normalized === 'user name is') {
          if (currentMode !== 'mode2') {
            return;
          }
          setLoginActiveField('username');
          feedback('Username field selected.');
          return;
        }

        if (normalized === 'email is') {
          if (currentMode !== 'mode2') {
            return;
          }
          if (loginView !== 'signup') {
            feedback('Email field is available only on the sign up form.');
            return;
          }
          setLoginActiveField('email');
          feedback('Email field selected.');
          return;
        }

        if (normalized === 'password is' || normalized === 'password') {
          if (currentMode !== 'mode2') {
            return;
          }
          setLoginActiveField('password');
          feedback('Password field selected.');
          return;
        }

        if (normalized === 'delete') {
          if (currentMode !== 'mode2') {
            return;
          }
          deleteFromLoginField();
          return;
        }

        if (currentMode === 'mode2' && loginActiveField) {
          const reservedCommands = new Set([
            'normal mode',
            'voice mode',
            'username is',
            'user name is',
            'email is',
            'password is',
            'password',
            'delete',
            'sign up',
            'sign in',
            'change form',
            'refresh'
          ]);

          if (!reservedCommands.has(normalized)) {
            appendToLoginField(loginActiveField, spokenText);
            return;
          }
        }

        if (normalized === 'sign up') {
          if (loginView !== 'signup') {
            feedback('You are on the sign in form. Say change form first.');
            return;
          }
          await submitLogin();
          return;
        }

        if (normalized === 'sign in') {
          if (loginView !== 'signin') {
            feedback('You are on the sign up form. Say change form first.');
            return;
          }
          await submitLogin();
          return;
        }

        return;
      }

      if (normalized === 'stop') {
        stop();
        return;
      }
      if (normalized === 'continue') {
        continueSpeech();
        return;
      }
      if (normalized === 'say again') {
        repeat();
        return;
      }
      if (!voiceArmed) {
        if (normalized === 'activate') {
          setCommandModeSelectionOpen(true);
          feedback('Voice system activated. Say mode 1 or mode 2.');
        }
        return;
      }
      if (commandModeSelectionOpen && ['mode 1', 'mode 2'].includes(normalized)) {
        setCurrentMode(normalized === 'mode 2' ? 'mode2' : 'mode1');
        setCommandModeSelectionOpen(false);
        feedback(`${normalized} selected.`);
        return;
      }

      if (normalized === 'scroll up' || normalized === 'go up') {
        smoothScrollByInches('up');
        return;
      }
      if (normalized === 'scroll down' || normalized === 'go down') {
        smoothScrollByInches('down');
        return;
      }
      if (normalized.startsWith('focus ')) {
        focusProduct(findProductMatch(flatProducts, normalized.replace('focus ', '')));
        return;
      }
      if (normalized === 'next') {
        moveFocus('next');
        return;
      }
      if (normalized === 'previous') {
        moveFocus('previous');
        return;
      }
      if (normalized === 'select') {
        const product = selectedProduct || flatProducts.find((item) => item.id === currentFocus);
        setSelectedProduct(product || null);
        feedback(product ? `${product.name} opened.` : 'No focused item selected.', product ? 'info' : 'error');
        return;
      }
      if (normalized === 'add to cart') {
        const product = selectedProduct || flatProducts.find((item) => item.id === currentFocus);
        if (product) {
          await addProductToCart(product);
        }
        return;
      }
      if (normalized === 'get now' || normalized === 'buy this') {
        const product = selectedProduct || flatProducts.find((item) => item.id === currentFocus);
        if (product) {
          await addProductToGetNow(product);
        }
        return;
      }
      if (normalized === 'open cart') {
        openOverlay('cart');
        await summarizeCart();
        return;
      }
      if (normalized === 'open wish list') {
        openOverlay('wishlist');
        return;
      }
      if (normalized === 'close wish list' || normalized === 'exit wish list') {
        closeOverlay('wishlist');
        return;
      }
      if (normalized === 'open search') {
        openOverlay('search');
        return;
      }
      if (normalized === 'exit search') {
        closeOverlay('search');
        return;
      }
      if (normalized === 'open chat') {
        setActivePage('chat');
        feedback('Chat opened. Start with tell me.');
        return;
      }
      if (normalized === 'exit chat') {
        setActivePage('home');
        return;
      }
      if (normalized.startsWith('tell me')) {
        await askChatDirect(spokenText);
        return;
      }
      if (normalized === 'open recommendation') {
        openOverlay('recommendation');
        return;
      }
      if (normalized === 'exit recommendation') {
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
        await handleRecommendationUpdate('remove', normalized.replace('remove ', ''));
        return;
      }
      if (normalized === 'open system') {
        openOverlay('system');
        return;
      }
      if (normalized === 'exit system') {
        closeOverlay('system');
        return;
      }
      if (normalized.startsWith('change background color to ')) {
        const color = normalized.replace('change background color to ', '');
        setSettings((current) => ({
          ...current,
          background: ['slate', 'emerald', 'amber'].includes(color) ? color : current.background
        }));
        feedback(`Background changed to ${color}.`);
        return;
      }
      if (normalized === 'enlarge text') {
        setSettings((current) => ({ ...current, textScale: Math.min(current.textScale + 0.1, 1.4) }));
        feedback('Text enlarged.');
        return;
      }
      if (normalized === 'shrink text') {
        setSettings((current) => ({ ...current, textScale: Math.max(current.textScale - 0.1, 0.9) }));
        feedback('Text shrunk.');
        return;
      }
      if (normalized === 'bold text') {
        setSettings((current) => ({ ...current, fontWeight: '700' }));
        feedback('Bold text applied.');
        return;
      }
      if (normalized === 'semi-bold') {
        setSettings((current) => ({ ...current, fontWeight: '600' }));
        feedback('Semi-bold text applied.');
        return;
      }
      if (normalized === 'list commands') {
        feedback('Commands listed on screen.');
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        return;
      }
      if (normalized === 'proceed') {
        closeOverlay('cart');
        openOverlay('getNow');
        feedback('Proceeding to checkout.');
        return;
      }
      if (normalized === 'summarize cart') {
        await summarizeCart();
        return;
      }
      if (normalized.startsWith('add ') && overlays.wishlist) {
        await requestWishlistDirect(spokenText.replace(/add /i, '').trim());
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
        setOverlays(initialOverlays);
        setActivePage('home');
      }
    },
    [
      addProductToCart,
      addProductToGetNow,
      appendToLoginField,
      closeOverlay,
      commandModeSelectionOpen,
      continueSpeech,
      currentFocus,
      currentMode,
      deleteFromLoginField,
      feedback,
      flatProducts,
      handleRecommendationUpdate,
      loginActiveField,
      loginView,
      moveFocus,
      openOverlay,
      overlays.recommendation,
      overlays.wishlist,
      recommendationInput,
      repeat,
      requestWishlistDirect,
      selectedProduct,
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
          onViewChange={(view) => {
            setLoginView(view);
            setLoginActiveField('');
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
            onSelectProduct={focusProduct}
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
          />
          <MicButton
            armed={voiceArmed}
            onClick={() => {
              setVoiceArmed((current) => !current);
              setCommandModeSelectionOpen(false);
              feedback(!voiceArmed ? 'Mic armed. Say activate.' : 'Mic disabled.');
            }}
          />
        </>
      )}

      <ToastStack toasts={toasts} />
    </VoiceMartContext.Provider>
  );
}

export default App;
