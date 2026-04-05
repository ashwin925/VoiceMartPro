import { GlassButton } from '../ui/GlassButton.jsx';
import { Panel } from '../ui/Panel.jsx';

export const ChatPanel = ({ chatInput, onChatInputChange, onSubmit, reply, loading, mode }) => (
  <Panel
    title="AI Chatbot"
    subtitle='Start with "tell me" to get a response. Use "exit chat" to close it.'
    actions={<GlassButton onClick={onSubmit}>{loading ? 'Thinking...' : 'Ask'}</GlassButton>}
  >
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <textarea
        value={chatInput}
        onChange={(event) => onChatInputChange(event.target.value)}
        rows={6}
        placeholder='Example: tell me latest iPhone model'
        className="w-full rounded-[1.5rem] border border-white/10 bg-slate-900/55 p-4 text-sm text-white outline-none focus:border-cyan-300/60"
      />
      <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/45 p-4 text-sm text-slate-200">
        <div className="mb-2 text-xs uppercase tracking-[0.24em] text-cyan-200">Response mode</div>
        <div className="mb-4 font-semibold text-white">
          {mode === 'mode2' ? 'Voice + text output' : 'Text output'}
        </div>
        <div className="rounded-[1.25rem] bg-white/5 p-4 leading-7 text-slate-100">
          {reply || 'Your AI response will appear here.'}
        </div>
      </div>
    </div>
  </Panel>
);
