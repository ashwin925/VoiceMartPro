const commands = [
  'click mic to arm commands',
  'help / exit',
  'change type',
  'scroll up / scroll down / go up / go down',
  'scroll up twice / thrice',
  'scroll down twice / thrice',
  'focus <title or product>',
  'remove focus',
  'next / previous',
  'add to cart / get now / buy this',
  'open cart / open wish list / open search / open chat / open recommendation / open system',
  'add <product> / remove <product> in wishlist',
  'light mode / dark mode',
  'exit, exit chat, exit search, exit recommendation, exit wish list',
  'list commands',
  'summarize cart'
];

export const CommandList = () => (
  <div className="glass-panel mt-8 rounded-[2rem] p-6">
    <h3 className="font-display text-2xl font-semibold text-white">Voice command set</h3>
    <div className="mt-4 grid gap-3 text-sm text-slate-200 md:grid-cols-2">
      {commands.map((command) => (
        <div key={command} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          {command}
        </div>
      ))}
    </div>
  </div>
);
