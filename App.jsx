import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, 
  Send, 
  CheckCircle, 
  MessageCircle, 
  ClipboardCheck, 
  Home, 
  Video, 
  HelpCircle,
  Users,
  Settings,
  MoreVertical,
  Plus
} from 'lucide-react';

/**
 * THE BRIDGE: CORE LOGIC & DATA
 * ----------------------------
 * This object manages the Kathy Richardson Hiding Assessment logic,
 * mapping strategies to levels and recommending activities.
 */
const ASSESSMENT_CONFIG = {
  strategies: [
    { id: 'A', label: 'Knows quickly / No errors', level: 'A', status: 'Ready to Apply' },
    { id: 'P+', label: 'Knows all but 1 quickly / Uses relationships', level: 'P+', status: 'Needs Practice' },
    { id: 'P', label: 'Figures out 2 or more / Counts on or back', level: 'P', status: 'Needs Practice' },
    { id: 'P-', label: 'Counts all for up to half / May have 1 error', level: 'P-', status: 'Needs Practice' },
    { id: 'I', label: 'Counts all for more than half / 2 errors', level: 'I', status: 'Needs Instruction' },
    { id: 'N', label: '3+ errors / Guessing / No answer', level: 'N', status: 'Needs Prerequisite' }
  ],
  activities: [
    { id: '2:3-7', title: 'Grab Bag Subtraction', type: 'P', description: 'Using a paper bag and counters to find missing parts.' },
    { id: '2:3-8', title: 'The Tub Game', type: 'I', description: 'Hiding counters under a tub to describe parts.' },
    { id: '2:3-12', title: 'Number Shapes', type: 'N', description: 'Foundational subitizing and group recognition.' }
  ]
};

// --- COMPONENTS ---

const ChatView = () => {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'teacher', text: "Hi! How did the Grab Bag game go today?", time: '10:00 AM' },
    { id: 2, sender: 'parent', text: "Leo loved it! He's getting much faster with 6.", time: '2:15 PM' }
  ]);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    setMessages([...messages, { 
      id: Date.now(), 
      sender: 'teacher', 
      text: input, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-gray-50">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'teacher' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl shadow-sm ${m.sender === 'teacher' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border rounded-tl-none'}`}>
              <p className="text-sm">{m.text}</p>
              <span className="text-[10px] opacity-70 mt-1 block">{m.time}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 bg-white border-t flex gap-2">
        <input 
          className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && send()}
        />
        <button onClick={send} className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

const AssessmentView = ({ onComplete }) => {
  const [step, setStep] = useState('select'); // select, verify, test, summary
  const [target, setTarget] = useState(6);
  const [promptIdx, setPromptIdx] = useState(0);
  const [history, setHistory] = useState([]);
  const [typedAnswer, setTypedAnswer] = useState('');

  const currentHiding = useMemo(() => {
    const combos = [[2, target-2], [4, target-4], [1, target-1], [3, target-3]];
    return combos[promptIdx % combos.length];
  }, [target, promptIdx]);

  const handleStrategy = (strat) => {
    const newEntry = { target, prompt: currentHiding, strategy: strat };
    const newHistory = [...history, newEntry];
    setHistory(newHistory);

    if (strat.level === 'A') {
      // If mastered, move up or end
      if (promptIdx < 2) {
        setPromptIdx(promptIdx + 1);
        setTypedAnswer('');
      } else {
        setStep('summary');
      }
    } else if (['P+', 'P', 'P-'].includes(strat.level)) {
      setStep('summary');
    } else {
      // Needs instruction, descend
      setTarget(target - 1);
      setPromptIdx(0);
      setTypedAnswer('');
      setStep('verify');
    }
  };

  if (step === 'select') {
    return (
      <div className="p-6 space-y-6">
        <h2 className="text-xl font-bold text-gray-800">Start Hiding Assessment</h2>
        <p className="text-sm text-gray-500">Pick a starting number based on previous observations.</p>
        <div className="grid grid-cols-4 gap-3">
          {[3,4,5,6,7,8,9,10].map(n => (
            <button key={n} onClick={() => {setTarget(n); setStep('verify');}} 
              className="aspect-square rounded-xl border-2 border-blue-100 hover:border-blue-500 hover:bg-blue-50 text-xl font-bold text-blue-700 transition-all">
              {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'verify') {
    return (
      <div className="p-8 text-center space-y-6">
        <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto text-3xl font-bold">
          {target}
        </div>
        <div className="space-y-2">
          <p className="text-lg font-medium">"Can you hand me {target} counters?"</p>
          <p className="text-sm text-gray-500">Wait for student to count them out.</p>
        </div>
        <button onClick={() => setStep('test')} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg">
          Confirmed: Start {target}
        </button>
        <button onClick={() => setStep('select')} className="text-sm text-gray-400">Change number</button>
      </div>
    );
  }

  if (step === 'test') {
    return (
      <div className="p-4 space-y-4">
        <div className="bg-white rounded-2xl p-6 border shadow-sm text-center">
          <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-2">Prompt {promptIdx + 1} for {target}</p>
          <p className="text-xl font-semibold">"I'm showing you <span className="text-blue-600 underline decoration-2">{currentHiding[0]}</span> counters."</p>
          <p className="text-2xl font-bold mt-2 text-blue-800">"How many are hiding?"</p>
        </div>

        <input 
          type="number" 
          className="w-full text-center text-3xl font-bold p-4 border-b-2 focus:outline-none focus:border-blue-500" 
          placeholder="?"
          value={typedAnswer}
          onChange={e => setTypedAnswer(e.target.value)}
        />

        <div className="grid gap-2">
          {ASSESSMENT_CONFIG.strategies.map(s => (
            <button 
              key={s.id}
              onClick={() => handleStrategy(s)}
              className="flex justify-between items-center p-3 rounded-xl border bg-white hover:bg-blue-50 active:scale-95 transition-all text-left"
            >
              <div>
                <span className="block text-sm font-bold text-gray-700">{s.label}</span>
                <span className="text-xs text-gray-400">{s.status}</span>
              </div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border 
                ${s.level === 'A' ? 'bg-green-100 text-green-700' : 
                  s.level.startsWith('P') ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                {s.level}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'summary') {
    const finalResult = history[history.length - 1];
    const isPractice = finalResult.strategy.level.startsWith('P');
    return (
      <div className="p-6 space-y-6 text-center">
        <div className="bg-green-50 p-6 rounded-3xl border border-green-100">
          <CheckCircle className="mx-auto text-green-500 mb-2" size={48} />
          <h3 className="text-2xl font-bold text-green-800">Assessment Complete</h3>
          <p className="text-green-700 mt-1">Working Range Identified</p>
        </div>

        <div className="flex justify-around items-center">
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase">Fluent Level</p>
            <p className="text-3xl font-black text-blue-900">{isPractice ? target - 1 : 'N/A'}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase">Working Range</p>
            <p className="text-3xl font-black text-orange-600">{target-1}, {target}, {target+1}</p>
          </div>
        </div>

        <div className="bg-white border rounded-2xl p-4 text-left">
          <p className="text-sm font-bold text-gray-500 mb-3">Recommended Activity:</p>
          <div className="flex gap-4">
            <div className="bg-blue-100 p-3 rounded-xl text-blue-600"><ClipboardCheck /></div>
            <div>
              <p className="font-bold text-gray-800">Grab Bag Subtraction</p>
              <p className="text-xs text-gray-500">Practice identifying missing parts mentally using models.</p>
            </div>
          </div>
        </div>

        <button 
          onClick={() => onComplete({ target, level: finalResult.strategy.level })}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg"
        >
          Publish to Family Board
        </button>
      </div>
    );
  }
};

const ParentDashboard = ({ studentData }) => {
  const [selectedGame, setSelectedGame] = useState(null);
  const [activeNumber, setActiveNumber] = useState(studentData.workingNum);
  const [playedToday, setPlayedToday] = useState(false);

  // Daily reset check (Simulation)
  useEffect(() => {
    const key = `played_${new Date().toLocaleDateString()}`;
    if (localStorage.getItem(key)) setPlayedToday(true);
  }, []);

  const handleFinish = () => {
    const key = `played_${new Date().toLocaleDateString()}`;
    localStorage.setItem(key, 'true');
    setPlayedToday(true);
  };

  if (selectedGame) {
    return (
      <div className="p-4 space-y-6 animate-in slide-in-from-right duration-300">
        <button onClick={() => setSelectedGame(null)} className="flex items-center text-blue-600 font-bold mb-2">
          <ChevronLeft size={20}/> Back to Choice Board
        </button>

        <h2 className="text-2xl font-black text-gray-800">{selectedGame.title}</h2>

        <div>
          <p className="text-xs font-bold text-gray-400 uppercase mb-2">1. Choose your number</p>
          <div className="flex gap-3">
            {[activeNumber-1, activeNumber, activeNumber+1].map(n => (
              <button key={n} onClick={() => setActiveNumber(n)}
                className={`flex-1 py-3 rounded-xl text-xl font-bold border-2 transition-all 
                ${activeNumber === n ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-100 text-gray-400'}`}>
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="relative aspect-video bg-gray-900 rounded-3xl overflow-hidden group">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
               <Video className="text-white" size={32} />
            </div>
          </div>
          <p className="absolute bottom-4 left-4 text-white text-xs font-bold bg-black/40 px-3 py-1 rounded-full backdrop-blur">
            How to play with {activeNumber} counters
          </p>
        </div>

        <div className="bg-yellow-50 border border-yellow-100 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-yellow-800 font-bold text-sm">
            <HelpCircle size={18}/> Questions to Ask:
          </div>
          <ul className="text-sm text-yellow-900/80 italic space-y-2 list-disc pl-4">
            <li>"We have {activeNumber} in the bag. If you take out 2, how many are hiding?"</li>
            <li>"Before you count, what do you think it will be?"</li>
            <li>"How many more do you need to get back to {activeNumber}?"</li>
          </ul>
        </div>

        <button 
          onClick={handleFinish}
          disabled={playedToday}
          className={`w-full py-5 rounded-2xl text-xl font-bold shadow-xl transition-all active:scale-95
          ${playedToday ? 'bg-gray-100 text-gray-400' : 'bg-green-500 text-white hover:bg-green-600'}`}
        >
          {playedToday ? '✓ Played Today!' : 'I Played This!'}
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black text-blue-900">Hi, Leo!</h1>
          <p className="text-gray-500">Ready for some math fun?</p>
        </div>
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">L</div>
      </div>

      <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-3xl text-white shadow-xl shadow-blue-200">
        <p className="text-xs opacity-80 font-bold uppercase tracking-widest mb-1">Your Focus</p>
        <h2 className="text-xl font-bold mb-4">Mastering Number {activeNumber}</h2>
        <div className="flex gap-2">
          {[1,2,3,4,5].map(day => (
            <div key={day} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border ${day <= (playedToday ? 3 : 2) ? 'bg-white text-blue-600' : 'bg-white/20 border-white/20'}`}>
              {day <= (playedToday ? 3 : 2) ? '★' : day}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Your Games</h3>
          <span className="text-xs text-blue-600 font-bold">3 choices</span>
        </div>
        <div className="grid gap-4">
          {ASSESSMENT_CONFIG.activities.map(game => (
            <button 
              key={game.id} 
              onClick={() => setSelectedGame(game)}
              className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 text-left active:scale-95 transition-all"
            >
              <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-2xl">
                {game.title.includes('Bag') ? '🎒' : game.title.includes('Tub') ? '🛁' : '🔳'}
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800">{game.title}</p>
                <p className="text-xs text-gray-400 truncate w-48">{game.description}</p>
              </div>
              <ChevronLeft className="rotate-180 text-gray-300" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ENTRY ---

export default function App() {
  const [activeTab, setActiveTab] = useState('assessment'); // assessment, parent, chat, rosters
  const [studentLevel, setStudentLevel] = useState({ name: 'Leo', workingNum: 6 });

  return (
    <div className="min-h-screen bg-white text-slate-900 max-w-md mx-auto border-x shadow-2xl flex flex-col relative">
      
      {/* Scrollable Area */}
      <main className="flex-1 pb-24 overflow-y-auto">
        {activeTab === 'assessment' && (
          <AssessmentView onComplete={(res) => {
            setStudentLevel({...studentLevel, workingNum: res.target});
            setActiveTab('parent');
          }} />
        )}
        
        {activeTab === 'parent' && (
          <ParentDashboard studentData={studentLevel} />
        )}

        {activeTab === 'chat' && (
          <ChatView />
        )}

        {activeTab === 'rosters' && (
          <div className="p-6 space-y-6">
            <h2 className="text-2xl font-bold">Class Roster</h2>
            <div className="space-y-3">
              {['Leo A.', 'Sarah M.', 'James T.', 'Mia R.'].map(name => (
                <div key={name} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center font-bold text-blue-700">{name[0]}</div>
                    <div>
                      <p className="font-bold text-sm">{name}</p>
                      <p className="text-[10px] text-gray-400">Last assessed: 2 days ago</p>
                    </div>
                  </div>
                  <MoreVertical size={16} className="text-gray-400" />
                </div>
              ))}
              <button className="w-full border-2 border-dashed border-gray-200 p-4 rounded-2xl flex items-center justify-center gap-2 text-gray-400 font-bold">
                <Plus size={18} /> Add Student / Sync Clever
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t h-20 flex items-center justify-around px-2 z-50">
        <NavButton active={activeTab === 'assessment'} icon={<ClipboardCheck />} label="Assess" onClick={() => setActiveTab('assessment')} />
        <NavButton active={activeTab === 'parent'} icon={<Home />} label="Parent" onClick={() => setActiveTab('parent')} />
        <NavButton active={activeTab === 'chat'} icon={<MessageCircle />} label="Chat" onClick={() => setActiveTab('chat')} />
        <NavButton active={activeTab === 'rosters'} icon={<Users />} label="Roster" onClick={() => setActiveTab('rosters')} />
      </nav>
    </div>
  );
}

const NavButton = ({ active, icon, label, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
  >
    <div className={`p-2 rounded-xl transition-all ${active ? 'bg-blue-50' : ''}`}>
      {React.cloneElement(icon, { size: 22, strokeWidth: active ? 2.5 : 2 })}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
  </button>
);
