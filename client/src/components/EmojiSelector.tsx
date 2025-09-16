import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const POPULAR_EMOJIS = ["😊", "😔", "😴", "🔥", "✅"];

const EMOJI_CATEGORIES = {
  "Faces": ["😊", "😂", "🥰", "😍", "🤗", "🙂", "😉", "😌", "😔", "😢", "😰", "😤", "😡", "🤔", "😴", "🥱", "🙄", "😬"],
  "Activities": ["💪", "🏃‍♂️", "🧘‍♂️", "📚", "✍️", "🎵", "🎨", "🍳", "🛠️", "💼", "🎯", "⚡"],
  "Symbols": ["✅", "❌", "⭐", "🔥", "💯", "👍", "👎", "❤️", "💚", "💙", "🧡", "💛"]
};

type EmojiSelectorProps = {
  selectedEmoji?: string;
  onEmojiSelect: (emoji: string) => void;
};

export default function EmojiSelector({ selectedEmoji, onEmojiSelect }: EmojiSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleEmojiSelect = (emoji: string) => {
    onEmojiSelect(emoji);
    setIsOpen(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Day Mood:</span>
        {POPULAR_EMOJIS.map(emoji => (
          <Button
            key={emoji}
            variant={selectedEmoji === emoji ? "default" : "ghost"}
            size="sm"
            onClick={() => onEmojiSelect(emoji)}
            className="text-lg p-2 h-auto"
            data-testid={`button-emoji-${emoji}`}
          >
            {emoji}
          </Button>
        ))}
        
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              size="sm"
              data-testid="button-emoji-more"
            >
              More...
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-3">
              {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
                <div key={category}>
                  <h4 className="text-sm font-medium mb-2">{category}</h4>
                  <div className="grid grid-cols-8 gap-1">
                    {emojis.map(emoji => (
                      <Button
                        key={emoji}
                        variant={selectedEmoji === emoji ? "default" : "ghost"}
                        size="sm"
                        onClick={() => handleEmojiSelect(emoji)}
                        className="text-lg p-1 h-auto"
                        data-testid={`button-emoji-extended-${emoji}`}
                      >
                        {emoji}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {selectedEmoji && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEmojiSelect("")}
            data-testid="button-emoji-clear"
            className="text-xs"
          >
            Clear
          </Button>
        )}
      </div>
      
      {selectedEmoji && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Selected:</span>
          <span className="text-2xl">{selectedEmoji}</span>
        </div>
      )}
    </div>
  );
}