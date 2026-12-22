import {inBubble} from '@/lib/containment';
import {readCached} from '@/lib/bison/privacy/firewallPolicy';
import { useEffect,useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { requestMicrophone, PERMISSION_STATE } from '@/lib/device/permissions';

// Microphone button. The permission prompt fires only from this tap.
// If speech recognition is unavailable the button still reports the grant,
// and the text field stays exactly as it was.
export default function VoiceInputButton({ onTranscript, onNotice, disabled }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(()=>{const abort=()=>{recognitionRef.current?.abort();setListening(false)};window.addEventListener('bison:contain',abort);return ()=>{window.removeEventListener('bison:contain',abort);recognitionRef.current?.abort()}},[]);
  const stop = () => {
    try { recognitionRef.current?.stop(); } catch (e) {}
    setListening(false);
  };

  const handleClick = async () => {
    if (listening) {
      stop();
      return;
    }

    if(inBubble())return;
    if(readCached()?.lockdown||readCached()?.master_firewall||!readCached()?.channels?.tools){onNotice?.('Speech may use an online service. Review External Tools in Privacy, or type here.');return}
    if(!window.confirm('Allow dictation for this turn? Your browser may process audio online.'))return;
    const permission = await requestMicrophone();
    if (!permission.granted) {
      onNotice?.(permission.state === PERMISSION_STATE.UNSUPPORTED
        ? 'Voice input is not supported in this browser. Typing works exactly the same.'
        : permission.message);
      return;
    }

    const Recognition = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;
    if (!Recognition) {
      onNotice?.('Microphone access granted. Live dictation is not available in this browser, so keep typing — nothing else changes.');
      return;
    }

    if(inBubble())return;
    const recognition = new Recognition();
    recognition.lang = (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) onTranscript?.(transcript);
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
        onNotice?.('Voice input stopped: the browser blocked the microphone. Typing still works.');
      }
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch (e) {
      onNotice?.('Voice input could not start. Typing works exactly the same.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={listening ? 'Stop voice input' : 'Start voice input'}
      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors disabled:opacity-30 ${
        listening ? 'bg-mint text-void' : 'bg-secondary text-ink-dim hover:text-ink'
      }`}
    >
      {listening ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
    </button>
  );
}