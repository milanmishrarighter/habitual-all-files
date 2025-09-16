import { useState } from "react";
import EmojiSelector from '../EmojiSelector';

export default function EmojiSelectorExample() {
  const [selectedEmoji, setSelectedEmoji] = useState("😊");

  return (
    <div className="p-4">
      <EmojiSelector 
        selectedEmoji={selectedEmoji}
        onEmojiSelect={(emoji) => {
          console.log(`Emoji selected: ${emoji}`);
          setSelectedEmoji(emoji);
        }}
      />
    </div>
  );
}