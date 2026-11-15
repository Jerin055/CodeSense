import { useState, useCallback } from 'react';
import { Editor } from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileCode2, Copy, Check, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { slideUpVariants } from '@/lib/animations';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  filename?: string;
  language?: string;
  isTyping?: boolean;
}

export function CodeEditor({
  value,
  onChange,
  filename = 'solution.c',
  language = 'c',
  isTyping = false,
}: CodeEditorProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [value]);

  const getLanguageLabel = (lang: string) => {
    const labels: Record<string, string> = {
      c: 'C',
      cpp: 'C++',
      python: 'Python',
      javascript: 'JavaScript',
      typescript: 'TypeScript',
      java: 'Java',
    };
    return labels[lang] || lang.toUpperCase();
  };

  const getLanguageColor = (lang: string) => {
    const colors: Record<string, string> = {
      c: 'text-blue-400',
      cpp: 'text-blue-400',
      python: 'text-yellow-400',
      javascript: 'text-amber-400',
      typescript: 'text-blue-500',
      java: 'text-orange-400',
    };
    return colors[lang] || 'text-blue-400';
  };

  return (
    <motion.div
      className={cn(
        'relative flex flex-col rounded-xl overflow-hidden transition-all duration-300',
        'bg-[#1e1e1e] border border-border/50',
        isFocused && 'code-editor-glow',
        isTyping && 'ring-2 ring-primary/30',
        isFullscreen && 'fixed inset-4 z-50'
      )}
      initial="hidden"
      animate="visible"
      variants={slideUpVariants}
    >
      {/* VS Code-style Top Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#252526] border-b border-border/30">
        {/* Left: Window Controls + Filename */}
        <div className="flex items-center gap-3">
          {/* Window Controls */}
          <div className="flex items-center gap-1.5">
            <motion.div
              className="w-3 h-3 rounded-full bg-[#ff5f56] cursor-pointer"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            />
            <motion.div
              className="w-3 h-3 rounded-full bg-[#ffbd2e] cursor-pointer"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            />
            <motion.div
              className="w-3 h-3 rounded-full bg-[#27c93f] cursor-pointer"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            />
          </div>

          {/* Filename */}
          <div className="flex items-center gap-2 ml-3">
            <FileCode2 className={cn('w-4 h-4', getLanguageColor(language))} />
            <span className="text-sm text-foreground/90 font-medium">{filename}</span>
            {isTyping && (
              <motion.span
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </div>
        </div>

        {/* Right: Language Badge + Actions */}
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs font-mono border-border/50 text-muted-foreground"
          >
            {getLanguageLabel(language)}
          </Badge>

          <div className="flex items-center gap-1 ml-2">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                onClick={handleCopy}
              >
                <AnimatePresence mode="wait">
                  {isCopied ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <Check className="w-3.5 h-3.5 text-green-500" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="copy"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                onClick={() => setIsFullscreen(!isFullscreen)}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div
  className={cn(
    "flex-1 relative h-full",
    isFullscreen ? "min-h-[80vh]" : "min-h-[500px]"
  )}
>
        <Editor
  height={isFullscreen ? "80vh" : "500px"}
  language={language}
  value={value}
  theme="vs-dark"
  onChange={(newValue) => onChange(newValue || '')}
  onMount={(editor) => {
    // 👇 IMPORTANT: force layout
    setTimeout(() => {
      editor.layout();
    }, 0);

    editor.onDidFocusEditorText(() => setIsFocused(true));
    editor.onDidBlurEditorText(() => setIsFocused(false));
  }}
  options={{
    automaticLayout: true,
    fontSize: 14,
    minimap: { enabled: false },
  }}
/>

        {/* Typing Indicator Overlay */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <motion.div
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              />
              <span className="text-xs text-primary font-medium">Typing...</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}