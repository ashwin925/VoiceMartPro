import { GlassButton } from '../components/ui/GlassButton.jsx';
import { CommandList } from '../components/voice/CommandList.jsx';
import { VoiceStatus } from '../components/voice/VoiceStatus.jsx';
import { Navbar } from '../components/layout/Navbar.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { ProductSection } from '../components/products/ProductSection.jsx';
import { ChatPanel } from '../components/chat/ChatPanel.jsx';
import { OverlayPage } from '../components/system/OverlayPage.jsx';

const CartContent = ({ items, onClose, onProceed, summary }) => (
  <div className="space-y-5">
    <div className="grid gap-3">
      {items.length ? (
        items.map((item) => (
          <div key={item.productId} className="rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-white">{item.name}</div>
                <div className="mt-1 text-sm text-slate-300">
                  Qty {item.quantity} | ${item.price} | {item.category}
                </div>
              </div>
              <div className="text-lg font-semibold text-white">${(item.quantity * item.price).toFixed(2)}</div>
            </div>
          </div>
        ))
      ) : (
        <div className="rounded-[1.5rem] border border-dashed border-white/10 px-4 py-6 text-slate-300">
          Cart is empty.
        </div>
      )}
    </div>
    <div className="rounded-[1.5rem] bg-white/5 p-4 text-sm text-slate-100">{summary}</div>
    <div className="flex flex-wrap gap-3">
      <GlassButton onClick={onProceed}>Proceed</GlassButton>
      <GlassButton className="bg-transparent" onClick={onClose}>
        Exit
      </GlassButton>
    </div>
  </div>
);

const WishlistContent = ({ requests, input, onInputChange, onSubmit, onRemove, onClose }) => (
  <div className="space-y-5">
    <div className="flex flex-col gap-3 md:flex-row">
      <input
        value={input}
        onChange={(event) => onInputChange(event.target.value)}
        placeholder='Add a product request, or say "add <product>"'
        className="flex-1 rounded-[1.25rem] border border-white/10 bg-slate-900/55 px-4 py-3 text-white outline-none focus:border-cyan-300/60"
      />
      <GlassButton onClick={onSubmit}>Send request</GlassButton>
      <GlassButton className="bg-transparent" onClick={onClose}>
        Exit wish list
      </GlassButton>
    </div>
    <div className="grid gap-3">
      {requests.length ? (
        requests.map((request, index) => (
          <div key={`${request.product}-${index}`} className="flex items-center justify-between rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-3 text-slate-100">
            <span>{request.product}</span>
            <GlassButton className="bg-transparent px-3 py-2 text-xs" onClick={() => onRemove(request.product)}>
              Remove
            </GlassButton>
          </div>
        ))
      ) : (
        <div className="rounded-[1.5rem] border border-dashed border-white/10 px-4 py-6 text-slate-300">
          No wishlist requests yet.
        </div>
      )}
    </div>
  </div>
);

const SearchContent = ({ query, onQueryChange, result }) => (
  <div className="space-y-5">
    <input
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      placeholder="Search products"
      className="w-full rounded-[1.5rem] border border-cyan-300/50 bg-cyan-400/10 px-5 py-4 text-white outline-none shadow-[0_0_35px_rgba(34,211,238,0.2)]"
    />
    <div className="rounded-[1.5rem] bg-white/5 p-4 text-sm text-slate-100">
      {result ? `Highlighted result: ${result.name}` : 'Search results will highlight matching products.'}
    </div>
  </div>
);

const RecommendationsContent = ({ items, input, onInputChange, onAdd, onRemove, onClose }) => (
  <div className="space-y-5">
    <div className="flex flex-col gap-3 md:flex-row">
      <input
        value={input}
        onChange={(event) => onInputChange(event.target.value)}
        placeholder='Say "add recommendation" or type a keyword'
        className="flex-1 rounded-[1.25rem] border border-white/10 bg-slate-900/55 px-4 py-3 text-white outline-none focus:border-cyan-300/60"
      />
      <GlassButton onClick={onAdd}>Add recommendation</GlassButton>
      <GlassButton className="bg-transparent" onClick={onClose}>
        Exit recommendation
      </GlassButton>
    </div>
    <div className="grid gap-3 md:grid-cols-2">
      {items.length ? (
        items.map((item) => (
          <div key={item} className="flex items-center justify-between rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-slate-100">{item}</span>
            <GlassButton className="bg-transparent px-3 py-2 text-xs" onClick={() => onRemove(item)}>
              Remove
            </GlassButton>
          </div>
        ))
      ) : (
        <div className="rounded-[1.5rem] border border-dashed border-white/10 px-4 py-6 text-slate-300">
          Recommendations will grow from your searches and explicit adds.
        </div>
      )}
    </div>
  </div>
);

const SystemContent = ({ settings, onChangeColor, onTextChange, onWeightChange, onClose }) => (
  <div className="space-y-5">
    <div className="grid gap-4 md:grid-cols-3">
      {['slate', 'emerald', 'amber'].map((color) => (
        <GlassButton key={color} onClick={() => onChangeColor(color)}>
          Background {color}
        </GlassButton>
      ))}
    </div>
    <div className="flex flex-wrap gap-3">
      <GlassButton onClick={() => onTextChange('enlarge')}>Enlarge text</GlassButton>
      <GlassButton onClick={() => onTextChange('shrink')}>Shrink text</GlassButton>
      <GlassButton onClick={() => onWeightChange('bold')}>Bold text</GlassButton>
      <GlassButton onClick={() => onWeightChange('semibold')}>Semi-bold</GlassButton>
      <GlassButton className="bg-transparent" onClick={onClose}>
        Exit system
      </GlassButton>
    </div>
    <div className="rounded-[1.5rem] bg-white/5 p-4 text-sm text-slate-100">
      Current settings: {settings.background} background, text scale {settings.textScale.toFixed(1)}, weight {settings.fontWeight}
    </div>
  </div>
);

export const MainPage = ({
  products,
  focusedProductId,
  registerProductRef,
  onAddToCart,
  onGetNow,
  currentMode,
  activePage,
  lastCommand,
  voiceFeedback,
  listening,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenGetNow,
  onOpenWishlist,
  onProceedCart,
  overlays,
  cart,
  getNow,
  cartSummary,
  wishlistRequests,
  wishlistInput,
  onWishlistInputChange,
  onWishlistSubmit,
  onWishlistRemove,
  chatInput,
  onChatInputChange,
  onChatSubmit,
  chatReply,
  chatLoading,
  recommendationInput,
  onRecommendationInputChange,
  onRecommendationAdd,
  onRecommendationRemove,
  recommendations,
  settings,
  onSystemColor,
  onSystemTextChange,
  onSystemWeightChange,
  onCloseOverlay,
  searchResult,
  helpOpen
}) => (
  <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
    <div className="sticky top-0 z-30 space-y-4 pb-4">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onOpenCart={onOpenCart}
        onOpenGetNow={onOpenGetNow}
        onOpenWishlist={onOpenWishlist}
      />

      <VoiceStatus
        currentMode={currentMode}
        activePage={activePage}
        lastCommand={lastCommand}
        feedback={voiceFeedback}
        listening={listening}
      />
    </div>

    <div className="mb-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="glass-panel rounded-[2rem] p-6">
        <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Welcome back</div>
        <h1 className="mt-3 font-display text-4xl font-semibold text-white">Shop by voice, browse by focus, and move fast.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200">
          Activate the mic, pick your mode, and use natural commands to move through products, open tools, and complete actions with voice feedback.
        </p>
      </div>
      <div className="glass-panel rounded-[2rem] p-6">
        <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Quick state</div>
        <div className="mt-4 grid gap-3 text-sm text-slate-100">
          <div className="rounded-[1.25rem] bg-white/5 px-4 py-3">Cart items: {cart.reduce((sum, item) => sum + item.quantity, 0)}</div>
          <div className="rounded-[1.25rem] bg-white/5 px-4 py-3">Get now queue: {getNow.length}</div>
          <div className="rounded-[1.25rem] bg-white/5 px-4 py-3">Recommendations: {recommendations.length}</div>
        </div>
      </div>
    </div>

    {products.map((section) => (
      <ProductSection
        key={section.category}
        section={section}
        focusedProductId={focusedProductId}
        registerProductRef={registerProductRef}
        onAddToCart={onAddToCart}
        onGetNow={onGetNow}
      />
    ))}

    <ChatPanel
      chatInput={chatInput}
      onChatInputChange={onChatInputChange}
      onSubmit={onChatSubmit}
      reply={chatReply}
      loading={chatLoading}
      mode={currentMode}
    />

    <CommandList />
    <Footer />

    <OverlayPage open={overlays.cart} title="Cart Page" subtitle='Use "proceed" or "exit".'>
      <CartContent items={cart} summary={cartSummary} onClose={() => onCloseOverlay('cart')} onProceed={onProceedCart} />
    </OverlayPage>

    <OverlayPage open={overlays.getNow} title="Get Now Page" subtitle="Direct checkout queue.">
      <div className="space-y-4">
        {getNow.length ? (
          getNow.map((item) => (
            <div key={item.productId} className="rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-4 text-slate-100">
              {item.name} | Qty {item.quantity} | ${(item.price * item.quantity).toFixed(2)}
            </div>
          ))
        ) : (
          <div className="rounded-[1.5rem] border border-dashed border-white/10 px-4 py-6 text-slate-300">
            Get now is empty.
          </div>
        )}
        <GlassButton className="bg-transparent" onClick={() => onCloseOverlay('getNow')}>
          Exit
        </GlassButton>
      </div>
    </OverlayPage>

    <OverlayPage open={overlays.wishlist} title="Wishlist Page" subtitle='Say "add <product>" to request a product by email.'>
      <WishlistContent
        requests={wishlistRequests}
        input={wishlistInput}
        onInputChange={onWishlistInputChange}
        onSubmit={onWishlistSubmit}
        onRemove={onWishlistRemove}
        onClose={() => onCloseOverlay('wishlist')}
      />
    </OverlayPage>

    <OverlayPage open={overlays.search} title="Search System" subtitle='Say "exit search" to close it.'>
      <SearchContent query={searchQuery} onQueryChange={onSearchChange} result={searchResult} />
    </OverlayPage>

    <OverlayPage open={overlays.recommendation} title="Recommendation System" subtitle='Use "add recommendation", "remove <word>", "ok", "cancel", or "exit recommendation".'>
      <RecommendationsContent
        items={recommendations}
        input={recommendationInput}
        onInputChange={onRecommendationInputChange}
        onAdd={onRecommendationAdd}
        onRemove={onRecommendationRemove}
        onClose={() => onCloseOverlay('recommendation')}
      />
    </OverlayPage>

    <OverlayPage open={overlays.system} title="System Control" subtitle="Change the visual presentation with voice or touch.">
      <SystemContent
        settings={settings}
        onChangeColor={onSystemColor}
        onTextChange={onSystemTextChange}
        onWeightChange={onSystemWeightChange}
        onClose={() => onCloseOverlay('system')}
      />
    </OverlayPage>

    <OverlayPage open={helpOpen} title="Help" subtitle='Say "exit" to return to the main page.'>
      <CommandList />
    </OverlayPage>
  </div>
);
