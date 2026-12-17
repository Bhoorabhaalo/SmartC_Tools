import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, AlertTriangle, Braces, CheckCircle2, ChevronRight, Code2, Copy, Cpu, Database, Download, FileCode2, GitBranch, Layers, Play, RefreshCw, Sparkles, Terminal, Zap, BookOpen, Eye, Workflow } from 'lucide-react';
import './style.css';

const examples = {
  'Arithmetic': `int main() {\n    int a = 10;\n    int b = 20;\n    int result = a + b * 2;\n    print(result);\n    return 0;\n}`,
  'Parentheses': `int main() {\n    int x = (8 + 2) * 3;\n    int y = x - 5;\n    print(y);\n    return 0;\n}`,
  'Conditional': `int main() {\n    int marks = 85;\n    if (marks >= 40) {\n        print(marks);\n    }\n    return 0;\n}`,
  'Variables': `int main() {\n    int price = 120;\n    int quantity = 3;\n    int total = price * quantity;\n    print(total);\n    return 0;\n}`
};

function parseTree(raw) {
  const lines = (raw || '').split('\n').filter(Boolean);
  if (!lines.length || lines[0].startsWith('AST unavailable')) return null;
  const root = { label: lines[0].trim(), children: [], depth: -1 };
  const stack = [root];
  lines.slice(1).forEach(line => {
    const depth = Math.floor((line.match(/^\s*/)?.[0].length || 0) / 2);
    const node = { label: line.trim(), children: [], depth };
    while (stack.length > depth + 1) stack.pop();
    stack[stack.length - 1].children.push(node);
    stack.push(node);
  });
  return root;
}
function TreeNode({ node, root = false }) {
  return <li className={root ? 'tree-root' : ''}><div className="node-card"><span className="node-type">{node.label.split(':')[0]}</span><b>{node.label.includes(':') ? node.label.split(':').slice(1).join(':').trim() : node.label}</b></div>{node.children.length > 0 && <ul>{node.children.map((child, i) => <TreeNode key={`${child.label}-${i}`} node={child}/>)}</ul>}</li>;
}

function App() {
  const [code, setCode] = useState(examples.Arithmetic);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('AST Diagram');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const ast = useMemo(() => parseTree(data?.ast), [data]);
  const tabs = ['AST Diagram', 'AST Text', 'Tokens', 'Symbols', 'TAC', 'Optimized', 'Assembly', 'Output', 'Diagnostics'];
  const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
  async function compile() {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`${API_BASE}/api/compile`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: code }) });
      const rawText = await response.text();
      let result;
      try { result = JSON.parse(rawText); } catch { throw new Error(response.ok ? 'Invalid response from compiler API' : `Compiler service error (${response.status})`); }
      if (!response.ok) throw new Error(result.error || 'Compilation failed');
      setData(result); setTab(result.success ? 'AST Diagram' : 'Diagnostics');
    } catch (e) { setError(`${e.message || 'Unable to reach compiler service'}. Please verify the compiler API connection and try again.`); }
    finally { setBusy(false); }
  }
  function saveFile(name, text, type = 'text/plain') {
    const blob = new Blob([text], { type }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
  }
  async function copy(text) { try { await navigator.clipboard.writeText(text); setNotice('Copied to clipboard'); setTimeout(() => setNotice(''), 1800); } catch { setNotice('Clipboard access is unavailable in this browser'); } }
  function panelContent() {
    if (!data) return <div className="empty"><div className="empty-orb"><Workflow size={30}/></div><b>Your compiler results will appear here</b><span>Choose an example or write C-Lite code, then run the compiler.</span></div>;
    if (tab === 'AST Diagram') return ast ? <div className="ast-canvas"><div className="ast-caption"><span><span className="legend-dot"/> Parent-child syntax structure</span><button className="tiny-action" onClick={() => copy(data.ast)}><Copy size={13}/> Copy AST</button></div><ul className="ast-tree"><TreeNode node={ast} root/></ul></div> : <div className="empty small">AST is unavailable. Fix the syntax errors first.</div>;
    if (tab === 'AST Text') return <pre className="tree">{data.ast}</pre>;
    const key = ({ Tokens: 'tokens', Symbols: 'symbols', TAC: 'tac', Optimized: 'optimized', Assembly: 'assembly', Output: 'output' })[tab];
    const arr = key ? data[key] : [...(data.errors || []).map(x => `ERROR · ${x}`), ...(data.warnings || []).map(x => `WARNING · ${x}`)];
    return arr?.length ? <div className="rows">{arr.map((item, i) => <div className={`row ${tab === 'Diagnostics' ? 'diag' : ''}`} key={i}><span>{String(i + 1).padStart(2, '0')}</span><code>{item}</code></div>)}</div> : <div className="empty small">{tab === 'Diagnostics' ? 'No errors or warnings. Clean compilation!' : 'No output generated for this phase.'}</div>;
  }
  const diagnosticCount = (data?.errors?.length || 0) + (data?.warnings?.length || 0);
  return <div className="app">
    <aside className="sidebar"><div className="brand"><div className="logo"><Code2 size={22}/></div><div><b>SmartC<span> Pro</span></b><small>COMPILER INTELLIGENCE</small></div></div>
      <div className="navlabel">YOUR WORKSPACE</div><div className="nav active"><FileCode2/> Compiler Studio <span className="nav-pill">LIVE</span></div><div className="nav" onClick={() => setShowGuide(!showGuide)}><BookOpen/> Learning Guide</div>
      <div className="side-card"><div className="side-card-icon"><Sparkles size={16}/></div><b>Compiler explorer</b><p>Visualize every transformation from source code to target instructions.</p><button onClick={() => setShowGuide(!showGuide)}> {showGuide ? 'Close guide' : 'How it works'} <ChevronRight size={13}/></button></div>
      <div className="sidebottom"><div><i/> ENGINE ONLINE <b>v2.1</b></div><p>React interface · C++17 compiler engine</p></div>
    </aside>
    <main>
      <header><div><div className="crumb">SMARTC PRO <ChevronRight size={13}/> COMPILER STUDIO</div><h1>Code. Compile. <span>Understand.</span></h1><p>An interactive visual journey through the compiler design process.</p></div><div className="header-right"><span className="live"><i/> SYSTEM READY</span><button className="ghost" onClick={() => data && saveFile('smartc-analysis.json', JSON.stringify({ source: code, result: data }, null, 2), 'application/json')} disabled={!data}><Download size={15}/> Export Report</button></div></header>
      {showGuide && <section className="guide"><b>How to explore SmartC Pro</b><p>1. Select a sample program. 2. Click Compile & Visualize. 3. Open AST Diagram to see the syntax tree. 4. Explore Tokens, Symbol Table, TAC and Optimized Code to understand each compiler phase.</p></section>}
      <section className="hero-strip"><div><span className="eyebrow">THE COMPILER PIPELINE</span><h2>From human-readable code to machine-level logic</h2><p>Seven connected stages · one live visualization</p></div><div className="pipeline-mini">{[['01','SOURCE'],['02','LEXER'],['03','PARSER'],['04','SEMANTIC'],['05','IR / TAC'],['06','OPTIMIZER'],['07','TARGET']].map(([n,t],i)=><React.Fragment key={n}><div className={`phase ${data?.success ? 'done' : ''}`}><small>{n}</small><b>{t}</b></div>{i<6&&<div className="phase-line"/>}</React.Fragment>)}</div></section>
      <section className="workgrid"><div className="panel editor"><div className="panelhead"><div><span className="dotblue"/><b>Source Code Editor</b><span className="muted">main.c</span></div><div className="head-actions"><select aria-label="Load code example" onChange={e => { if (e.target.value) setCode(examples[e.target.value]); }} defaultValue=""><option value="" disabled>Load example</option>{Object.keys(examples).map(x => <option key={x}>{x}</option>)}</select><button className="iconbtn" onClick={() => { setCode(examples.Arithmetic); setData(null); setError(''); }} title="Reset editor"><RefreshCw size={15}/></button></div></div>
        <div className="editorbody"><div className="gutter">{code.split('\n').map((_, i) => <div key={i}>{String(i + 1).padStart(2, '0')}</div>)}</div><textarea spellCheck="false" value={code} onChange={e => setCode(e.target.value)} aria-label="C-Lite source code editor" /></div>
        <div className="editorfoot"><span><i/> C-LITE LANGUAGE</span><span>{code.split('\n').length} LINES&nbsp; · &nbsp;{code.length} CHARACTERS</span></div><button className="run" onClick={compile} disabled={busy}><Play size={16} fill="currentColor"/>{busy ? 'Compiling source…' : 'Compile & Visualize'}<span>CTRL ↵</span></button>{error && <div className="errorbox"><AlertTriangle size={14}/>{error}</div>}{notice && <div className="notice">{notice}</div>}
        <div className="editor-tools"><button onClick={() => copy(code)}><Copy size={13}/> Copy source</button><button onClick={() => saveFile('main.c', code)}><Download size={13}/> Download .c</button><span>Educational C-like subset</span></div>
      </div>
      <div className="panel output"><div className="panelhead"><div><Terminal size={16}/><b>Compilation Inspector</b></div>{data && <span className={`badge ${data.success ? 'good' : 'bad'}`}>{data.success ? '✓ COMPILE SUCCESS' : '✕ COMPILE FAILED'}</span>}</div>
        <div className="tabs">{tabs.map(t => <button className={tab === t ? 'selected' : ''} onClick={() => setTab(t)} key={t}>{t === 'AST Diagram' && <Workflow size={12}/ >}{t}</button>)}</div><div className="result">{panelContent()}</div>
        <div className="outputfoot"><span><Activity size={13}/> {data ? `${data.tokens.length} TOKENS ANALYZED` : 'WAITING FOR SOURCE'}</span><span>{data?.success ? <><CheckCircle2 size={13}/> ALL CHECKS PASSED</> : data ? <><AlertTriangle size={13}/> {diagnosticCount} DIAGNOSTIC(S)</> : <><Eye size={13}/> PREVIEW MODE</>}</span></div>
      </div></section>
      <section className="metrics"><div className="metric"><div className="metricicon"><Braces/></div><div><small>LEXICAL TOKENS</small><b>{data?.tokens.length ?? '—'}</b><span>Recognized language units</span></div></div><div className="metric"><div className="metricicon"><Database/></div><div><small>SYMBOLS</small><b>{data?.symbols.length ?? '—'}</b><span>Tracked identifiers</span></div></div><div className="metric"><div className="metricicon"><Zap/></div><div><small>TAC INSTRUCTIONS</small><b>{data?.tac.length ?? '—'}</b><span>Intermediate representation</span></div></div><div className="metric"><div className="metricicon"><CheckCircle2/></div><div><small>DIAGNOSTICS</small><b>{data ? diagnosticCount : '—'}</b><span>Errors and warnings</span></div></div></section>
      <footer>SMARTC PRO <span>✦</span> INTERACTIVE COMPILER DESIGN STUDIO <span className="footright">C++17 ENGINE · REACT UI · EDUCATIONAL BUILD</span></footer>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
